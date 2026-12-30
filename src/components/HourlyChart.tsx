import { useState } from 'react';
import { describe } from '../lib/conditions';
import { clockTime, temperature } from '../lib/format';
import type { Hour, Unit } from '../types';

interface Props {
  hours: Hour[];
  unit: Unit;
  title: string;
}

/** Temperature and rain have different units, so each gets its own plot on a shared time axis. */
export function HourlyChart({ hours, unit, title }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  if (hours.length === 0) return null;

  const last = hours.length - 1;
  const index = picked === null ? null : Math.min(picked, last);
  const shown = hours[index ?? 0]!;
  const temperatures = hours.map((hour) => hour.temperature);
  const high = Math.max(...temperatures);
  const low = Math.min(...temperatures);
  // A flat day should look flat, so the scale always covers at least 6 degrees.
  const spare = Math.max(0, 6 - (high - low)) / 2;
  const top = high + spare;
  // Extra room at the bottom keeps the lowest label clear of the axis.
  const range = (top - low + spare) * 1.25;
  const x = (i: number) => ((i + 0.5) / hours.length) * 100;
  const y = (value: number) => ((top - value) / range) * 100;
  const line = hours.map((hour, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(hour.temperature).toFixed(2)}`).join('');
  const maxAt = temperatures.indexOf(high);
  const minAt = temperatures.indexOf(low);
  const reading = `${clockTime(shown.time)}: ${temperature(shown.temperature, unit)}, ${shown.rainChance}% chance of rain, ${describe(shown.code, shown.isDay).toLowerCase()}`;

  function pickAt(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = Math.floor(((event.clientX - box.left) / box.width) * hours.length);
    setPicked(Math.max(0, Math.min(last, at)));
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const from = index ?? 0;
    const target = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setPicked(Math.max(0, Math.min(last, target)));
  }

  return (
    <section className="hourly" aria-labelledby="hourly-title">
      <h2 id="hourly-title">{title}</h2>
      <p className="hourly-reading">{reading}</p>
      <div
        className="plots"
        role="slider"
        tabIndex={0}
        aria-label="Hour"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index ?? 0}
        aria-valuetext={reading}
        onPointerMove={pickAt}
        onPointerDown={pickAt}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setPicked(null)}
        onKeyDown={onKeyDown}
      >
        {index !== null && <span className="crosshair" style={{ left: `${x(index)}%` }} />}
        <h3>Temperature</h3>
        <div className="plot plot-temperature">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={line} /></svg>
          {[...new Set([maxAt, minAt])].map((i) => (
            <span
              key={i}
              className="plot-label"
              data-below={i !== maxAt || undefined}
              style={{ left: `${Math.max(4, Math.min(96, x(i)))}%`, top: `${y(hours[i]!.temperature)}%` }}
            >
              {temperature(hours[i]!.temperature, unit)}
            </span>
          ))}
          {index !== null && <span className="plot-dot" style={{ left: `${x(index)}%`, top: `${y(shown.temperature)}%` }} />}
        </div>
        <h3>Chance of rain, up to {Math.max(...hours.map((hour) => hour.rainChance))}%</h3>
        <div className="plot plot-rain">
          {hours.map((hour, i) => (
            <span key={hour.time} data-picked={i === index || undefined} style={{ height: `${hour.rainChance}%` }} />
          ))}
          {hours.every((hour) => hour.rainChance < 5) && <p>No rain expected</p>}
        </div>
        <div className="plot-hours" aria-hidden="true">
          {hours.map((hour, i) => (i % 4 === 0 ? <span key={hour.time} style={{ left: `${x(i)}%` }}>{clockTime(hour.time)}</span> : null))}
        </div>
      </div>
      <details>
        <summary>Show as a table</summary>
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Weather</th><th scope="col">Temp</th><th scope="col">Rain</th><th scope="col">Wind</th></tr></thead>
            <tbody>
              {hours.map((hour) => (
                <tr key={hour.time}>
                  <th scope="row">{clockTime(hour.time)}</th>
                  <td>{describe(hour.code, hour.isDay)}</td>
                  <td>{temperature(hour.temperature, unit)}</td>
                  <td>{hour.rainChance}%</td>
                  <td>{Math.round(hour.wind)} km/h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
