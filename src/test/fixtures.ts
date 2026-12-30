import type { ForecastResponse } from '../api/forecast';
import type { Hour } from '../types';

export function hour(at: number, changes: Partial<Hour> = {}): Hour {
  return {
    time: `2026-12-30T${String(at).padStart(2, '0')}:00`,
    temperature: 22, rainChance: 0, rain: 0, code: 0, isDay: at >= 6 && at < 19, humidity: 45, wind: 8, uv: 3,
    ...changes,
  };
}

export const wholeDay = (changes: Partial<Hour> = {}) => Array.from({ length: 24 }, (_, i) => hour(i, changes));

/** A seven-day answer in the same shape as the real service, where it is now 09:30 on the first day. */
export function forecastResponse(): ForecastResponse {
  const dates = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2026, 11, 30 + i)).toISOString().slice(0, 10));
  const times = dates.flatMap((d) => Array.from({ length: 24 }, (_, h) => `${d}T${String(h).padStart(2, '0')}:00`));
  const each = (value: number) => times.map(() => value);
  return {
    timezone: 'Africa/Johannesburg',
    current: {
      time: '2026-12-30T09:30', temperature_2m: 24.4, apparent_temperature: 26, relative_humidity_2m: 40, is_day: 1,
      weather_code: 0, pressure_msl: 1014, wind_speed_10m: 9, wind_direction_10m: 90, wind_gusts_10m: 18,
    },
    hourly: {
      time: times, temperature_2m: each(24), precipitation_probability: each(0), precipitation: each(0),
      weather_code: each(0), is_day: times.map((t) => (Number(t.slice(11, 13)) >= 6 && Number(t.slice(11, 13)) < 19 ? 1 : 0)),
      relative_humidity_2m: each(40), wind_speed_10m: each(9), uv_index: each(3),
    },
    daily: {
      time: dates, sunrise: dates.map((d) => `${d}T05:17`), sunset: dates.map((d) => `${d}T19:01`),
      weather_code: dates.map(() => 0), temperature_2m_max: dates.map((_, i) => 30 + i), temperature_2m_min: dates.map(() => 18),
      uv_index_max: dates.map(() => 10), precipitation_sum: dates.map(() => 0), precipitation_probability_max: dates.map(() => 5),
    },
  };
}
