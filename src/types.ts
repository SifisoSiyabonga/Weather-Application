export interface Place {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
}

/** All times are local to the place, e.g. "2026-12-30T15:00". */
export interface Hour {
  time: string;
  temperature: number;
  rainChance: number;
  rain: number;
  code: number;
  isDay: boolean;
  humidity: number;
  wind: number;
  uv: number;
}

export interface Day {
  date: string;
  code: number;
  max: number;
  min: number;
  sunrise: string;
  sunset: string;
  uvMax: number;
  rainTotal: number;
  rainChance: number;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  isDay: boolean;
  code: number;
  pressure: number;
  wind: number;
  windDirection: number;
  gusts: number;
}

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  hours: Hour[];
  days: Day[];
}

export type Unit = 'C' | 'F';
