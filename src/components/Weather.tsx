import { useQuery } from '@tanstack/react-query';
import { fetchForecast } from '../api/forecast';
import { describe, iconFor, skyFor } from '../lib/conditions';
import { clockTime, dayName, temperature } from '../lib/format';
import type { Place } from '../types';
import { LocalClock } from './LocalClock';
import { WeatherIcon } from './WeatherIcon';

export function Weather({ place }: { place: Place }) {
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['forecast', place.id],
    queryFn: ({ signal }) => fetchForecast(place, signal),
    refetchInterval: 15 * 60 * 1000,
  });

  if (isPending) {
    return <div className="loading" role="status"><span className="visually-hidden">Loading the weather for {place.name}</span></div>;
  }

  if (!data) {
    return (
      <div className="problem" role="alert">
        <h1>The weather for {place.name} did not load</h1>
        <p>Check your connection and try again.</p>
        <button type="button" onClick={() => void refetch()} disabled={isFetching}>{isFetching ? 'Trying…' : 'Try again'}</button>
      </div>
    );
  }

  const { current, days, timezone } = data;
  return (
    <>
      <section className="now" data-sky={skyFor(current.code, current.isDay)} aria-labelledby="place-name">
        <h1 id="place-name">{place.name}</h1>
        <p>{place.region}</p>
        <p className="now-time"><LocalClock timezone={timezone} /></p>
        <div className="now-reading">
          <p className="now-temperature">{temperature(current.temperature)}</p>
          <WeatherIcon name={iconFor(current.code, current.isDay)} size={88} />
        </div>
        <p className="now-summary"><strong>{describe(current.code, current.isDay)}</strong>, feels like {temperature(current.feelsLike)}</p>
        <dl>
          <div><dt>Humidity</dt><dd>{Math.round(current.humidity)}%</dd></div>
          <div><dt>Wind</dt><dd>{Math.round(current.wind)} km/h</dd></div>
        </dl>
      </section>
      {isError && <p className="notice" role="status">No connection. This is the weather from {clockTime(current.time)}.</p>}
      <section className="week" aria-labelledby="week-title">
        <h2 id="week-title">5-day forecast</h2>
        <ul>
          {days.map((day) => (
            <li key={day.date}>
              <span className="week-day">{dayName(day.date, days[0]!.date)}</span>
              <WeatherIcon name={iconFor(day.code)} size={30} />
              <span className="week-text">{describe(day.code)}</span>
              <span className="week-max"><span className="visually-hidden">High </span>{temperature(day.max)}</span>
              <span className="week-min"><span className="visually-hidden">Low </span>{temperature(day.min)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
