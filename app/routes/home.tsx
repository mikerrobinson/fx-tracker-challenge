import type { Route } from "./+types/home";
import { Form, useLoaderData, useNavigation } from "react-router";

interface DayData {
  date: string;
  rate: number;
  pct_change: number | null;
}

interface SummaryData {
  start_rate: number;
  end_rate: number;
  total_pct_change: number;
  mean_rate: number;
  days?: DayData[];
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "FX Rate Tracker - EUR to USD" },
    { name: "description", content: "Track EUR to USD exchange rates over time" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");
  const breakdown = url.searchParams.get("breakdown") || "none";

  if (!start || !end) {
    return { data: null };
  }

  try {
    const summaryUrl = `${url.origin}/summary?start=${start}&end=${end}&breakdown=${breakdown}`;
    const response = await fetch(summaryUrl);

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await response.json();
    return { data, start, end, breakdown };
  } catch (error) {
    return { data: null, error: "Failed to load data" };
  }
}

export default function Home() {
  const loaderData = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  const today = new Date().toISOString().split("T")[0];
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ color: "#333", marginBottom: "0.5rem" }}>
        EUR → USD Exchange Rate Tracker
      </h1>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Track currency exchange rates with data from Frankfurter API
      </p>

      <div style={{ background: "#f5f5f5", padding: "1.5rem", borderRadius: "8px", marginBottom: "2rem" }}>
        <Form method="get" style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1", minWidth: "150px" }}>
            <label htmlFor="start" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Start Date
            </label>
            <input
              type="date"
              id="start"
              name="start"
              defaultValue={loaderData.start || weekAgo}
              style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ccc" }}
            />
          </div>

          <div style={{ flex: "1", minWidth: "150px" }}>
            <label htmlFor="end" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              End Date
            </label>
            <input
              type="date"
              id="end"
              name="end"
              defaultValue={loaderData.end || today}
              style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ccc" }}
            />
          </div>

          <div style={{ flex: "1", minWidth: "150px" }}>
            <label htmlFor="breakdown" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Breakdown
            </label>
            <select
              id="breakdown"
              name="breakdown"
              defaultValue={loaderData.breakdown || "none"}
              style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ccc" }}
            >
              <option value="none">Summary Only</option>
              <option value="day">Day by Day</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: "0.5rem 2rem",
              background: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "500",
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            {isLoading ? "Loading..." : "Get Rates"}
          </button>
        </Form>
      </div>

      {loaderData.error && (
        <div style={{ padding: "1rem", background: "#fee", border: "1px solid #fcc", borderRadius: "4px", marginBottom: "2rem" }}>
          <strong>Error:</strong> {loaderData.error}
        </div>
      )}

      {loaderData.data && (
        <div>
          <div style={{ background: "white", padding: "1.5rem", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)", marginBottom: "2rem" }}>
            <h2 style={{ marginTop: 0, marginBottom: "1rem", color: "#333" }}>Summary</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
              <div>
                <div style={{ color: "#666", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Start Rate</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "600" }}>
                  ${loaderData.data.start_rate.toFixed(4)}
                </div>
              </div>
              <div>
                <div style={{ color: "#666", fontSize: "0.875rem", marginBottom: "0.25rem" }}>End Rate</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "600" }}>
                  ${loaderData.data.end_rate.toFixed(4)}
                </div>
              </div>
              <div>
                <div style={{ color: "#666", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Total Change</div>
                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: "600",
                    color: loaderData.data.total_pct_change >= 0 ? "#28a745" : "#dc3545",
                  }}
                >
                  {loaderData.data.total_pct_change >= 0 ? "+" : ""}
                  {loaderData.data.total_pct_change.toFixed(2)}%
                </div>
              </div>
              <div>
                <div style={{ color: "#666", fontSize: "0.875rem", marginBottom: "0.25rem" }}>Mean Rate</div>
                <div style={{ fontSize: "1.5rem", fontWeight: "600" }}>
                  ${loaderData.data.mean_rate.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {loaderData.data.days && loaderData.data.days.length > 0 && (
            <div style={{ background: "white", padding: "1.5rem", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
              <h2 style={{ marginTop: 0, marginBottom: "1rem", color: "#333" }}>Daily Breakdown</h2>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid #ddd" }}>
                      <th style={{ padding: "0.75rem", textAlign: "left", fontWeight: "600" }}>Date</th>
                      <th style={{ padding: "0.75rem", textAlign: "right", fontWeight: "600" }}>Rate (USD)</th>
                      <th style={{ padding: "0.75rem", textAlign: "right", fontWeight: "600" }}>Change %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loaderData.data.days.map((day: DayData, index: number) => (
                      <tr key={day.date} style={{ borderBottom: "1px solid #eee" }}>
                        <td style={{ padding: "0.75rem" }}>{day.date}</td>
                        <td style={{ padding: "0.75rem", textAlign: "right", fontFamily: "monospace" }}>
                          ${day.rate.toFixed(4)}
                        </td>
                        <td
                          style={{
                            padding: "0.75rem",
                            textAlign: "right",
                            fontFamily: "monospace",
                            color: day.pct_change === null ? "#666" : day.pct_change >= 0 ? "#28a745" : "#dc3545",
                            fontWeight: "500",
                          }}
                        >
                          {day.pct_change === null
                            ? "—"
                            : `${day.pct_change >= 0 ? "+" : ""}${day.pct_change.toFixed(2)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: "3rem", padding: "1.5rem", background: "#f9f9f9", borderRadius: "8px", borderLeft: "4px solid #007bff" }}>
        <h3 style={{ marginTop: 0, color: "#333" }}>API Endpoints</h3>
        <div style={{ marginBottom: "1rem" }}>
          <strong>Health Check:</strong>
          <code style={{ display: "block", background: "white", padding: "0.5rem", borderRadius: "4px", marginTop: "0.25rem" }}>
            GET /health
          </code>
        </div>
        <div>
          <strong>Summary:</strong>
          <code style={{ display: "block", background: "white", padding: "0.5rem", borderRadius: "4px", marginTop: "0.25rem" }}>
            GET /summary?start=YYYY-MM-DD&end=YYYY-MM-DD&breakdown=day|none
          </code>
        </div>
      </div>

      <footer style={{ marginTop: "2rem", textAlign: "center", color: "#666", fontSize: "0.875rem" }}>
        <p>Data powered by Frankfurter API | Built with React Router 🍍</p>
      </footer>
    </div>
  );
}
