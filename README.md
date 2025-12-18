# RetrieveDataFromApi – Weather & Daylight (TypeScript)

Mobile app (Expo + React Native + TypeScript) that retrieves real data from a free open API.

## What it does

- Default location: **Dumaguete, Philippines**
- Fetches from **Open‑Meteo** (no API key required):
  - Current temperature (°C)
  - Wind speed (m/s)
  - Weather code
  - Sunrise time
  - Sunset time
  - Day length (formatted as HH:MM)
- UI button **“Use my location”** to fetch the same data using GPS (foreground location permission).

## Data source

- Open‑Meteo Forecast API: https://open-meteo.com/

This project uses Open‑Meteo specifically to avoid paid APIs / credit-card signup.

## Run

```bash
npm install
npm run start
```

Optional:

```bash
npm run android
npm run web
npm run typecheck
```

## Notes about API keys

- **No API key is used or required** for Open‑Meteo.
- If your course requires including an API key in the Moodle return file: state that this implementation uses a keyless open API.

## Location permissions

- iOS permission text is set in `app.json` (`NSLocationWhenInUseUsageDescription`).
- Android location permissions are included in `app.json`.
