import { airLevel, clockTime, compass, uvLevel } from '../lib/format';
import type { CurrentWeather, Day } from '../types';

interface Props {
  current: CurrentWeather;
  today: Day;
  airQuality: number | null | undefined;
  airLoading: boolean;
}

export function Details({ current, today, airQuality, airLoading }: Props) {
  const items: [label: string, value: string, note: string][] = [
    ['Wind', `${Math.round(current.wind)} km/h`, `From the ${compass(current.windDirection)}, gusts ${Math.round(current.gusts)}`],
    ['Humidity', `${Math.round(current.humidity)}%`, `Pressure ${Math.round(current.pressure)} hPa`],
    ['UV today', String(Math.round(today.uvMax)), uvLevel(today.uvMax)],
    ['Air quality', airQuality == null ? '–' : String(Math.round(airQuality)), airQuality == null ? (airLoading ? 'Loading…' : 'Not available') : airLevel(airQuality)],
    ['Sunrise', clockTime(today.sunrise), `Sunset ${clockTime(today.sunset)}`],
    ['Rain today', `${today.rainTotal.toFixed(1)} mm`, `${today.rainChance}% chance`],
  ];
  return (
    <section className="details" aria-labelledby="details-title">
      <h2 id="details-title">Right now</h2>
      <dl>
        {items.map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><strong>{value}</strong><span>{note}</span></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
