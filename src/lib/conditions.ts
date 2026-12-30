export type IconName = 'sun' | 'moon' | 'partly' | 'partly-night' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';
export type Sky = 'clear' | 'cloudy' | 'wet' | 'storm' | 'night';

/** Weather codes used by Open-Meteo (WMO table 4677). */
const LABELS: Record<number, string> = {
  0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
};

export const isStorm = (code: number) => code >= 95;

export function describe(code: number, isDay = true): string {
  if (code === 0 && isDay) return 'Sunny';
  return LABELS[code] ?? 'Unknown';
}

export function iconFor(code: number, isDay = true): IconName {
  if (code <= 1) return isDay ? 'sun' : 'moon';
  if (code === 2) return isDay ? 'partly' : 'partly-night';
  if (code === 3) return 'cloud';
  if (code <= 48) return 'fog';
  if (code <= 57) return 'drizzle';
  if (code <= 67) return 'rain';
  if (code <= 77 || code === 85 || code === 86) return 'snow';
  if (code <= 82) return 'rain';
  return 'storm';
}

export function skyFor(code: number, isDay: boolean): Sky {
  if (isStorm(code)) return 'storm';
  if (!isDay) return 'night';
  if (code <= 2) return 'clear';
  return code <= 48 ? 'cloudy' : 'wet';
}
