import type { Unit } from '../types';

export function temperature(celsius: number, unit: Unit): string {
  const value = Math.round(unit === 'C' ? celsius : (celsius * 9) / 5 + 32);
  // Rounding a small negative number gives -0, which would print as "-0".
  return `${value === 0 ? 0 : value}°`;
}

/** "2026-12-30T15:45" → "15:45" */
export const clockTime = (time: string) => time.slice(11, 16);

export const hourOf = (time: string) => Number(time.slice(11, 13));

export function dayName(date: string, today: string, style: 'short' | 'long' = 'short'): string {
  if (date === today) return 'Today';
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-ZA', { weekday: style, timeZone: 'UTC' });
}

export function compass(degrees: number): string {
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
  return points[Math.round(degrees / 45) % 8] ?? 'N';
}

export function uvLevel(uv: number): string {
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  return uv < 11 ? 'Very high' : 'Extreme';
}

/** European air quality index bands. */
export function airLevel(aqi: number): string {
  if (aqi <= 20) return 'Good';
  if (aqi <= 40) return 'Fair';
  if (aqi <= 60) return 'Moderate';
  if (aqi <= 80) return 'Poor';
  return aqi <= 100 ? 'Very poor' : 'Extremely poor';
}
