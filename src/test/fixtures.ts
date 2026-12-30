import type { ForecastResponse } from '../api/forecast';

/** A sunny answer in the same shape as the real service. */
export const forecastResponse = (): ForecastResponse => ({
  timezone: 'Africa/Johannesburg',
  current: {
    time: '2026-12-30T09:30', temperature_2m: 24.4, apparent_temperature: 26, relative_humidity_2m: 40,
    is_day: 1, weather_code: 0, wind_speed_10m: 9.2,
  },
  daily: {
    time: ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'],
    weather_code: [0, 2, 61, 95, 3],
    temperature_2m_max: [30, 31, 27, 24, 25],
    temperature_2m_min: [18, 19, 17, 16, 15],
  },
});
