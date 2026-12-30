import type { Forecast, Place } from '../types';
import { getJson } from './http';

const CURRENT = ['temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'is_day', 'weather_code', 'wind_speed_10m'] as const;
const DAILY = ['weather_code', 'temperature_2m_max', 'temperature_2m_min'] as const;

export interface ForecastResponse {
  timezone: string;
  current: { time: string } & Record<(typeof CURRENT)[number], number>;
  daily: { time: string[] } & Record<(typeof DAILY)[number], (number | null)[]>;
}

/** Turns the service's lists of numbers into the shapes the app works with. */
export function toForecast({ timezone, current, daily }: ForecastResponse): Forecast {
  return {
    timezone,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day === 1,
      code: current.weather_code,
      wind: current.wind_speed_10m,
    },
    days: daily.time.flatMap((date, i) => {
      const code = daily.weather_code[i];
      const max = daily.temperature_2m_max[i];
      const min = daily.temperature_2m_min[i];
      // Leave out a day with missing numbers instead of showing a made-up one.
      return code == null || max == null || min == null ? [] : [{ date, code, max, min }];
    }),
  };
}

export async function fetchForecast(place: Place, signal?: AbortSignal): Promise<Forecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: 'auto',
    forecast_days: '5',
    current: CURRENT.join(),
    daily: DAILY.join(),
  }).toString();
  return toForecast(await getJson<ForecastResponse>(url, signal));
}
