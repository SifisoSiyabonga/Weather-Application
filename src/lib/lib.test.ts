import { describe, expect, it } from 'vitest';
import { toForecast } from '../api/forecast';
import { forecastResponse } from '../test/fixtures';
import { describe as describeCode, iconFor, skyFor } from './conditions';
import { chartHours, hoursOfDay, nextStorm } from './forecast';
import { airLevel, clockTime, compass, dayName, temperature, uvLevel } from './format';

describe('format', () => {
  it('converts and rounds temperatures', () => {
    expect(temperature(24.4, 'C')).toBe('24°');
    expect(temperature(100, 'F')).toBe('212°');
    expect(temperature(-0.3, 'C')).toBe('0°');
  });

  it('names days', () => {
    expect(dayName('2026-12-30', '2026-12-30')).toBe('Today');
    expect(dayName('2026-12-31', '2026-12-30', 'long')).toBe('Thursday');
  });

  it('reads times, wind directions and levels', () => {
    expect(clockTime('2026-12-30T05:17')).toBe('05:17');
    expect([0, 90, 211, 359].map(compass)).toEqual(['N', 'E', 'SW', 'N']);
    expect([1, 5, 7, 10, 12].map(uvLevel)).toEqual(['Low', 'Moderate', 'High', 'Very high', 'Extreme']);
    expect([10, 121].map(airLevel)).toEqual(['Good', 'Extremely poor']);
  });
});

describe('conditions', () => {
  it('uses the right words and icon for day and night', () => {
    expect(describeCode(0, true)).toBe('Sunny');
    expect(describeCode(0, false)).toBe('Clear sky');
    expect(iconFor(0, false)).toBe('moon');
    expect([3, 45, 51, 63, 75, 81, 86, 96].map((code) => iconFor(code))).toEqual(
      ['cloud', 'fog', 'drizzle', 'rain', 'snow', 'rain', 'snow', 'storm'],
    );
  });

  it('shows a storm sky at night too', () => {
    expect(skyFor(95, false)).toBe('storm');
    expect(skyFor(0, false)).toBe('night');
  });
});

describe('forecast hours', () => {
  const forecast = toForecast(forecastResponse());

  it('leaves out hours that have passed today', () => {
    expect(hoursOfDay(forecast, '2026-12-30')[0]?.time).toBe('2026-12-30T09:00');
    expect(hoursOfDay(forecast, '2026-12-31')).toHaveLength(24);
  });

  it('charts the next 24 hours for today', () => {
    const hours = chartHours(forecast, '2026-12-30');
    expect(hours).toHaveLength(24);
    expect(hours.at(-1)?.time).toBe('2026-12-31T08:00');
  });

  it('copes with gaps in the data', () => {
    const response = forecastResponse();
    response.hourly.precipitation_probability[0] = null;
    expect(toForecast(response).hours[0]?.rainChance).toBe(0);
  });
});

describe('nextStorm', () => {
  it('finds a storm later today and ignores one that has passed', () => {
    const response = forecastResponse();
    response.hourly.weather_code[7] = 95;
    expect(nextStorm(toForecast(response))).toBeUndefined();
    response.hourly.weather_code[17] = 95;
    expect(nextStorm(toForecast(response))?.time).toBe('2026-12-30T17:00');
  });
});
