import { describe, expect, it } from 'vitest';
import { toForecast } from '../api/forecast';
import { forecastResponse } from '../test/fixtures';
import { describe as describeCode, iconFor, skyFor } from './conditions';
import { findProvinces } from './provinces';
import { clockTime, dayName, temperature } from './format';

describe('format', () => {
  it('rounds temperatures and never shows -0', () => {
    expect([24.4, 24.5, -0.3, -3.6].map(temperature)).toEqual(['24°', '25°', '0°', '-4°']);
  });

  it('names days and reads times', () => {
    expect(dayName('2026-12-30', '2026-12-30')).toBe('Today');
    expect(dayName('2026-12-31', '2026-12-30')).toBe('Thursday');
    expect(clockTime('2026-12-30T05:17')).toBe('05:17');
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

describe('toForecast', () => {
  it('leaves out a day with missing numbers', () => {
    const response = forecastResponse();
    response.daily.temperature_2m_max[1] = null;
    expect(toForecast(response).days.map((day) => day.date)).not.toContain('2026-12-31');
    expect(toForecast(response).days).toHaveLength(4);
  });
});

describe('findProvinces', () => {
  const names = (search: string) => findProvinces(search).map((province) => province.name);

  it('matches any word, short names and missing hyphens', () => {
    expect(names('Mpumalanga')).toEqual(['Mpumalanga']);
    expect(names('cape')).toEqual(['Eastern Cape', 'Northern Cape', 'Western Cape']);
    expect(names('kwazulu natal')).toEqual(['KwaZulu-Natal']);
    expect(names('KZN')).toEqual(['KwaZulu-Natal']);
    expect(names('Mamelodi')).toEqual([]);
  });
});
