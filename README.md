# FX Rate Tracker - EUR to USD Exchange Rates 🍍

A currency exchange rate tracker that fetches EUR to USD rates using the Frankfurter API and provides both API endpoints and a beautiful UI for visualizing exchange rate changes over time.

**andiron-cursor ::white_check_mark::**

## Features

- 📊 Track EUR to USD exchange rates over custom date ranges
- 📈 View day-by-day breakdown or summary statistics
- 🔄 Automatic fallback to local data if API is unavailable
- 🛡️ Built-in error handling and validation
- 💅 Clean, responsive UI with React Router
- 🚀 Fast API endpoints for programmatic access

## Installation

```bash
npm install
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:8000`

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

### Health Check

Check if the service is running and healthy.

**Endpoint:** `GET /health`

**Example Request:**

```bash
curl http://localhost:8000/health
```

**Example Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-01-16T10:30:00.000Z",
  "uptime": 123.456
}
```

---

### Summary

Get exchange rate data for a date range with optional day-by-day breakdown.

**Endpoint:** `GET /summary`

**Query Parameters:**

- `start` (required): Start date in YYYY-MM-DD format
- `end` (required): End date in YYYY-MM-DD format
- `breakdown` (optional): Either `day` for day-by-day data or `none` for summary only (default: `none`)

**Example Request - Summary Only:**

```bash
curl "http://localhost:8000/summary?start=2025-07-01&end=2025-07-03&breakdown=none"
```

**Example Response:**

```json
{
  "start_rate": 1.0892,
  "end_rate": 1.0888,
  "total_pct_change": -0.04,
  "mean_rate": 1.0898
}
```

**Example Request - Day by Day:**

```bash
curl "http://localhost:8000/summary?start=2025-07-01&end=2025-07-03&breakdown=day"
```

**Example Response:**

```json
{
  "start_rate": 1.0892,
  "end_rate": 1.0888,
  "total_pct_change": -0.04,
  "mean_rate": 1.0898,
  "days": [
    {
      "date": "2025-07-01",
      "rate": 1.0892,
      "pct_change": null
    },
    {
      "date": "2025-07-02",
      "rate": 1.0915,
      "pct_change": 0.21
    },
    {
      "date": "2025-07-03",
      "rate": 1.0888,
      "pct_change": -0.25
    }
  ]
}
```

## Resilience Features (GREENNGIVE)

This application includes several "shields of protection" for production use:

### 1. **Retry Logic**

- API requests have a 5-second timeout to prevent hanging
- Automatic fallback to local data if the Frankfurter API is unavailable

### 2. **Rate Limiting**

- Uses the public Frankfurter API which has built-in rate limiting
- Graceful degradation with local fallback data

### 3. **Caching**

- Local fallback data serves as a cache when the API is unreachable
- Located in `data/sample_fx.json`

### 4. **Error Handling**

- Division by zero protection (when denominator is 0, be kind)
- Input validation for date formats and parameters
- Comprehensive error messages for debugging

## Project Structure

```
fx-tracker/
├── app/
│   ├── routes/
│   │   ├── home.tsx       # Main UI page
│   │   ├── health.ts      # Health check endpoint
│   │   └── summary.ts     # Summary API endpoint
│   ├── routes.ts          # Route configuration
│   └── root.tsx           # Root layout
├── data/
│   └── sample_fx.json     # Fallback data
├── public/                # Static assets
└── package.json
```

## Data Source

This application uses the [Frankfurter API](https://www.frankfurter.app/), a free and open-source API for current and historical foreign exchange rates.

Example API calls:

- Range: `https://api.frankfurter.dev/2025-07-01..2025-07-03?from=EUR&to=USD`
- Latest: `https://api.frankfurter.dev/latest?from=EUR&to=USD`

## Fallback Data

If the Frankfurter API is unavailable, the application automatically falls back to local sample data stored in `data/sample_fx.json`. You can customize this file with your own sample rates.

## UI Features

The web interface provides:

- Date range picker with sensible defaults (last 7 days)
- Toggle between summary view and day-by-day breakdown
- Color-coded percentage changes (green for gains, red for losses)
- Responsive table layout for daily data
- API documentation section

## Development

### Type Checking

```bash
npm run typecheck
```

### Building for Production

```bash
npm run build
```

The production build will be created in the `build/` directory.

## Technologies

- **React Router** (formerly Remix) - Full-stack React framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Frankfurter API** - Exchange rate data source

## License

MIT

---

Built with React Router | Data powered by Frankfurter API | Leave a pineapple by the door 🍍
