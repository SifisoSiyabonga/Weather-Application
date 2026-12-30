export interface Place {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
}

/** Times are local to the place, e.g. "2026-12-30T15:00". */
export interface CurrentWeather {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  isDay: boolean;
  code: number;
  wind: number;
}

export interface Day {
  date: string;
  code: number;
  max: number;
  min: number;
}

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  days: Day[];
}
