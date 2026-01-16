import type { Route } from "./+types/summary";
import { readFileSync } from "fs";
import { join } from "path";

interface FXRateData {
  [date: string]: {
    EUR: number;
    USD: number;
  };
}

interface DayData {
  date: string;
  rate: number;
  pct_change: number | null;
}

interface SummaryResponse {
  start_rate: number;
  end_rate: number;
  total_pct_change: number;
  mean_rate: number;
  days?: DayData[];
}

async function fetchFXRates(
  startDate: string,
  endDate: string
): Promise<FXRateData> {
  const url = `https://api.frankfurter.dev/v1/${startDate}..${endDate}?from=EUR&to=USD`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    console.log(
      "Fetched data from Frankfurter API:",
      JSON.stringify(data, null, 2)
    );

    // Transform the response to match our expected format
    const rates: FXRateData = {};
    if (data.rates) {
      for (const [date, currencies] of Object.entries(data.rates)) {
        rates[date] = {
          EUR: 1.0,
          USD: (currencies as any).USD,
        };
      }
    }

    return rates;
  } catch (error) {
    console.error("Failed to fetch from Frankfurter API:", error);
    console.log("Falling back to local sample data...");
    // Fall back to local file and filter by date range
    return loadLocalFXData(startDate, endDate);
  }
}

function loadLocalFXData(startDate: string, endDate: string): FXRateData {
  try {
    const filePath = join(process.cwd(), "data", "sample_fx.json");
    const fileContent = readFileSync(filePath, "utf-8");
    const allData = JSON.parse(fileContent);

    // Filter data by date range
    const filteredData: FXRateData = {};
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (const [date, rates] of Object.entries(allData)) {
      const currentDate = new Date(date);
      if (currentDate >= start && currentDate <= end) {
        filteredData[date] = rates;
      }
    }

    return filteredData;
  } catch (error) {
    console.error("Failed to load local FX data:", error);
    throw new Error("Unable to load exchange rate data from fallback file");
  }
}

function calculatePctChange(current: number, previous: number): number {
  if (previous === 0) {
    // Guard division by zero; be kind
    return 0;
  }
  return ((current - previous) / previous) * 100;
}

function processFXData(
  data: FXRateData,
  breakdown: string,
  startDate: string,
  endDate: string
): SummaryResponse {
  const dates = Object.keys(data).sort();

  if (dates.length === 0) {
    throw new Error(
      `No data available for the date range ${startDate} to ${endDate}. ` +
        `The Frankfurter API only has historical data up to the current date. ` +
        `Try using dates in the past (e.g., 2024-10-01 to 2024-10-14 or 2025-01-06 to 2025-01-15).`
    );
  }

  const days: DayData[] = [];
  let totalRate = 0;

  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    const rate = data[date].USD;
    const previousRate = i > 0 ? data[dates[i - 1]].USD : null;
    const pct_change =
      previousRate !== null ? calculatePctChange(rate, previousRate) : null;

    days.push({
      date,
      rate,
      pct_change,
    });

    totalRate += rate;
  }

  const start_rate = days[0].rate;
  const end_rate = days[days.length - 1].rate;
  const total_pct_change = calculatePctChange(end_rate, start_rate);
  const mean_rate = totalRate / days.length;

  const response: SummaryResponse = {
    start_rate,
    end_rate,
    total_pct_change,
    mean_rate,
  };

  // Include day-by-day breakdown if requested
  if (breakdown === "day") {
    response.days = days;
  }

  return response;
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");
  const breakdown = url.searchParams.get("breakdown") || "none";

  // Validate required parameters
  if (!start || !end) {
    return Response.json(
      {
        error:
          "Missing required parameters: start and end dates (format: YYYY-MM-DD)",
      },
      { status: 400 }
    );
  }

  // Validate date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(start) || !dateRegex.test(end)) {
    return Response.json(
      { error: "Invalid date format. Use YYYY-MM-DD" },
      { status: 400 }
    );
  }

  // Validate breakdown parameter
  if (breakdown !== "day" && breakdown !== "none") {
    return Response.json(
      { error: "Invalid breakdown parameter. Use 'day' or 'none'" },
      { status: 400 }
    );
  }

  try {
    const fxData = await fetchFXRates(start, end);
    const summary = processFXData(fxData, breakdown);

    return Response.json(summary, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error processing summary request:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "An error occurred" },
      { status: 500 }
    );
  }
}
