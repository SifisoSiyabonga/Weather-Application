import { describe, iconFor, isStorm, skyFor } from '../lib/conditions';
import { nextStorm } from '../lib/forecast';
import { clockTime, temperature } from '../lib/format';
import type { Forecast, Place, Unit } from '../types';
import { LocalClock } from './LocalClock';
import { WeatherIcon } from './WeatherIcon';

interface Props {
  place: Place;
  forecast: Forecast;
  unit: Unit;
  saved: boolean;
  onToggleSaved: () => void;
}

export function Now({ place, forecast, unit, saved, onToggleSaved }: Props) {
  const { current, days } = forecast;
  const today = days[0];
  const storm = isStorm(current.code) ? undefined : nextStorm(forecast);

  return (
    <section className="now" data-sky={skyFor(current.code, current.isDay)} aria-labelledby="place-name">
      <div className="now-place">
        <div>
          <h1 id="place-name">{place.name}</h1>
          <p>{place.region}</p>
        </div>
        <button type="button" className="save" aria-pressed={saved} onClick={onToggleSaved}>
          {saved ? 'Saved' : 'Save place'}
        </button>
      </div>
      <div className="now-reading">
        <p className="now-temperature">{temperature(current.temperature, unit)}</p>
        <WeatherIcon name={iconFor(current.code, current.isDay)} size={96} />
      </div>
      <p className="now-summary">
        <strong>{describe(current.code, current.isDay)}</strong>, feels like {temperature(current.feelsLike, unit)}.
        {today && <> High {temperature(today.max, unit)}, low {temperature(today.min, unit)}.</>}
      </p>
      {storm && <p className="now-alert">Thunderstorm possible around {clockTime(storm.time)}.</p>}
      <p className="now-time">Local time <LocalClock timezone={forecast.timezone} /> · Weather from {clockTime(current.time)}</p>
    </section>
  );
}
