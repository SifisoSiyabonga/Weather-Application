import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchAirQuality, fetchForecast } from '../api/forecast';
import { useOnline } from '../hooks/useOnline';
import { chartHours, hoursOfDay } from '../lib/forecast';
import { dayName } from '../lib/format';
import type { Place, Unit } from '../types';
import { DayPlanner } from './DayPlanner';
import { Details } from './Details';
import { HourlyChart } from './HourlyChart';
import { Now } from './Now';
import { WeekForecast } from './WeekForecast';

interface Props {
  place: Place;
  unit: Unit;
  saved: boolean;
  onToggleSaved: () => void;
}

export function Dashboard({ place, unit, saved, onToggleSaved }: Props) {
  const online = useOnline();
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const forecast = useQuery({
    queryKey: ['forecast', place.id],
    queryFn: ({ signal }) => fetchForecast(place, signal),
    refetchInterval: 15 * 60 * 1000,
  });
  const air = useQuery({ queryKey: ['air', place.id], queryFn: ({ signal }) => fetchAirQuality(place, signal) });

  if (forecast.isPending) {
    return <div className="loading" role="status"><span className="visually-hidden">Loading the weather for {place.name}</span></div>;
  }

  const today = forecast.data?.days[0];
  if (!forecast.data || !today) {
    return (
      <div className="problem" role="alert">
        <h1>The weather for {place.name} did not load</h1>
        <p>{online ? 'The weather service did not answer.' : 'You are offline, and there is no saved forecast for this place yet.'}</p>
        <button type="button" onClick={() => void forecast.refetch()} disabled={forecast.isFetching}>
          {forecast.isFetching ? 'Trying…' : 'Try again'}
        </button>
      </div>
    );
  }

  const { data } = forecast;
  // After midnight the chosen day can drop out of the forecast.
  const date = data.days.some((day) => day.date === chosenDate) ? chosenDate! : today.date;
  const day = dayName(date, today.date, 'long');

  return (
    <div className="dashboard">
      {(!online || forecast.isError) && (
        <p className="notice" role="status">Showing the last forecast you loaded. It will update when the connection is back.</p>
      )}
      <Now place={place} forecast={data} unit={unit} saved={saved} onToggleSaved={onToggleSaved} />
      <DayPlanner hours={hoursOfDay(data, date)} day={day} />
      <HourlyChart hours={chartHours(data, date)} unit={unit} title={day === 'Today' ? 'Next 24 hours' : `${day}, hour by hour`} />
      <WeekForecast days={data.days} selected={date} unit={unit} onSelect={setChosenDate} />
      <Details current={data.current} today={today} airQuality={air.data} airLoading={air.isPending} />
    </div>
  );
}
