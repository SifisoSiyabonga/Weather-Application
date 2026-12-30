import type { Forecast, Place } from '../types';
import { getJson } from './http';

const CURRENT = [
  'temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'is_day', 'weather_code',
  'pressure_msl', 'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m',
] as const;
const HOURLY = [
  'temperature_2m', 'precipitation_probability', 'precipitation', 'weather_code', 'is_day',
  'relative_humidity_2m', 'wind_speed_10m', 'uv_index',
] as const;
const DAILY_NUMBERS = [
  'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'uv_index_max',
  'precipitation_sum', 'precipitation_probability_max',
] as const;

type Series<K extends string> = Record<K, (number | null)[]>;

export interface ForecastResponse {
  timezone: string;
  current: { time: string } & Record<(typeof CURRENT)[number], number>;
  hourly: { time: string[] } & Series<(typeof HOURLY)[number]>;
  daily: { time: string[]; sunrise: string[]; sunset: string[] } & Series<(typeof DAILY_NUMBERS)[number]>;
}

/** Turns the service's lists of numbers into the hours and days the app works with. */
export function toForecast(data: ForecastResponse): Forecast {
  const { current, hourly, daily } = data;
  return {
    timezone: data.timezone,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day === 1,
      code: current.weather_code,
      pressure: current.pressure_msl,
      wind: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      gusts: current.wind_gusts_10m,
    },
    hours: hourly.time.map((time, i) => ({
      time,
      temperature: hourly.temperature_2m[i] ?? 0,
      rainChance: hourly.precipitation_probability[i] ?? 0,
      rain: hourly.precipitation[i] ?? 0,
      code: hourly.weather_code[i] ?? 0,
      isDay: hourly.is_day[i] === 1,
      humidity: hourly.relative_humidity_2m[i] ?? 0,
      wind: hourly.wind_speed_10m[i] ?? 0,
      uv: hourly.uv_index[i] ?? 0,
    })),
    days: daily.time.map((date, i) => ({
      date,
      code: daily.weather_code[i] ?? 0,
      max: daily.temperature_2m_max[i] ?? 0,
      min: daily.temperature_2m_min[i] ?? 0,
      sunrise: daily.sunrise[i] ?? '',
      sunset: daily.sunset[i] ?? '',
      uvMax: daily.uv_index_max[i] ?? 0,
      rainTotal: daily.precipitation_sum[i] ?? 0,
      rainChance: daily.precipitation_probability_max[i] ?? 0,
    })),
  };
}

export async function fetchForecast(place: Place, signal?: AbortSignal): Promise<Forecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: 'auto',
    forecast_days: '7',
    current: CURRENT.join(),
    hourly: HOURLY.join(),
    daily: [...DAILY_NUMBERS, 'sunrise', 'sunset'].join(),
  }).toString();
  return toForecast(await getJson<ForecastResponse>(url, signal));
}

export async function fetchAirQuality(place: Place, signal?: AbortSignal): Promise<number | null> {
  const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  url.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'european_aqi',
  }).toString();
  const data = await getJson<{ current?: { european_aqi: number | null } }>(url, signal);
  return data.current?.european_aqi ?? null;
}
