import type { Forecast, Hour } from '../types';
import { isStorm } from './conditions';

/** The hours of one day. For today, hours that have already passed are left out. */
export function hoursOfDay(forecast: Forecast, date: string): Hour[] {
  const thisHour = `${forecast.current.time.slice(0, 13)}:00`;
  return forecast.hours.filter((hour) => hour.time.startsWith(date) && hour.time >= thisHour);
}

/** What the chart shows: a full day, or the next 24 hours when today is chosen. */
export function chartHours(forecast: Forecast, date: string): Hour[] {
  if (!forecast.current.time.startsWith(date)) return hoursOfDay(forecast, date);
  const thisHour = `${forecast.current.time.slice(0, 13)}:00`;
  return forecast.hours.filter((hour) => hour.time >= thisHour).slice(0, 24);
}

/** The first thunderstorm hour in the next 24 hours, if there is one. */
export function nextStorm(forecast: Forecast): Hour | undefined {
  return chartHours(forecast, forecast.current.time.slice(0, 10)).find((hour) => isStorm(hour.code));
}
