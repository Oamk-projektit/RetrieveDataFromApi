import type { Location } from '../types/location';
import type { WeatherReport } from '../types/weather';

type OpenMeteoResponse = {
  timezone?: string;
  current?: {
    time?: string;
    temperature_2m?: number;
    wind_speed_10m?: number;
    weather_code?: number;
  };
  daily?: {
    time?: string[];
    sunrise?: string[];
    sunset?: string[];
    daylight_duration?: number[];
  };
};

function buildForecastUrl(latitude: number, longitude: number): string {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', latitude.toString());
  url.searchParams.set('longitude', longitude.toString());
  url.searchParams.set('timezone', 'auto');

  // Current weather
  url.searchParams.set(
    'current',
    ['temperature_2m', 'wind_speed_10m', 'weather_code'].join(',')
  );

  // Daily astronomy-ish values
  url.searchParams.set(
    'daily',
    ['sunrise', 'sunset', 'daylight_duration'].join(',')
  );

  return url.toString();
}

function pickFirst<T>(arr: T[] | undefined): T | null {
  return arr && arr.length > 0 ? arr[0] : null;
}

export async function getWeatherReportForLocation(
  location: Location
): Promise<WeatherReport> {
  const url = buildForecastUrl(location.latitude, location.longitude);

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Open-Meteo request failed: ${res.status} ${res.statusText}`);
  }

  const data = (await res.json()) as OpenMeteoResponse;

  const sunriseIso = pickFirst(data.daily?.sunrise);
  const sunsetIso = pickFirst(data.daily?.sunset);
  const daylightDurationSeconds = pickFirst(data.daily?.daylight_duration);

  return {
    locationName: location.name,
    latitude: location.latitude,
    longitude: location.longitude,

    observedAtIso: data.current?.time ?? null,
    temperatureC:
      typeof data.current?.temperature_2m === 'number'
        ? data.current.temperature_2m
        : null,
    windSpeedMps:
      typeof data.current?.wind_speed_10m === 'number'
        ? data.current.wind_speed_10m
        : null,
    weatherCode:
      typeof data.current?.weather_code === 'number'
        ? data.current.weather_code
        : null,

    sunriseIso,
    sunsetIso,
    daylightDurationSeconds:
      typeof daylightDurationSeconds === 'number' ? daylightDurationSeconds : null,
  };
}
