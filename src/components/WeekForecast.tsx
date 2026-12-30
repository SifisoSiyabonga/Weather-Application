import { describe, iconFor } from '../lib/conditions';
import { dayName, temperature } from '../lib/format';
import type { Day, Unit } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface Props {
  days: Day[];
  selected: string;
  unit: Unit;
  onSelect: (date: string) => void;
}

export function WeekForecast({ days, selected, unit, onSelect }: Props) {
  const today = days[0]?.date ?? '';
  const coldest = Math.min(...days.map((day) => day.min));
  const span = Math.max(1, Math.max(...days.map((day) => day.max)) - coldest);
  const at = (value: number) => ((value - coldest) / span) * 100;

  return (
    <section className="week" aria-labelledby="week-title">
      <h2 id="week-title">Next 7 days</h2>
      <p className="hint">Choose a day to see its hours and plan.</p>
      <ul>
        {days.map((day) => (
          <li key={day.date}>
            <button type="button" aria-pressed={day.date === selected} onClick={() => onSelect(day.date)}>
              <span className="week-day">{dayName(day.date, today)}</span>
              <WeatherIcon name={iconFor(day.code)} size={30} />
              <span className="visually-hidden">{describe(day.code)}, </span>
              <span className="week-rain">{day.rainChance}%<span className="visually-hidden"> chance of rain, low </span></span>
              <span className="week-min">{temperature(day.min, unit)}</span>
              <span className="week-range" aria-hidden="true">
                <span style={{ left: `${at(day.min)}%`, right: `${100 - at(day.max)}%` }} />
              </span>
              <span className="visually-hidden"> high </span>
              <span className="week-max">{temperature(day.max, unit)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
