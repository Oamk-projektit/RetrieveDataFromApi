export type WeatherReport = {
  locationName: string;
  latitude: number;
  longitude: number;
  observedAtIso: string | null;

  temperatureC: number | null;
  windSpeedMps: number | null;
  weatherCode: number | null;

  sunriseIso: string | null;
  sunsetIso: string | null;
  daylightDurationSeconds: number | null;
};
