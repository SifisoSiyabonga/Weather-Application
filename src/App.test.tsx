import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createQueryClient } from './queryClient';
import { forecastResponse } from './test/fixtures';

const MAMELODI = [
  { id: 1, name: 'Mamelodi', latitude: 40, longitude: -3, country: 'Elsewhere', country_code: 'XX' },
  { id: 2, name: 'Mamelodi', latitude: -25.71, longitude: 28.37, country: 'South Africa', country_code: 'ZA', admin1: 'Gauteng' },
];

/** Stands in for the weather services. `answers` overrides one by host name. */
function renderApp(answers: Record<string, () => Response> = {}) {
  const fetchMock = vi.fn(async (input: URL) => {
    const custom = answers[input.hostname];
    if (custom) return custom();
    if (input.hostname.startsWith('geocoding')) return Response.json({ results: MAMELODI });
    if (input.hostname.startsWith('air')) return Response.json({ current: { european_aqi: 18 } });
    return Response.json(forecastResponse());
  });
  vi.stubGlobal('fetch', fetchMock);
  render(<QueryClientProvider client={createQueryClient(0)}><App /></QueryClientProvider>);
  return { user: userEvent.setup(), fetchMock };
}

const placeName = (name: string) => screen.findByRole('heading', { level: 1, name });

describe('App', () => {
  it('opens on Pretoria with the weather and a plan for today', async () => {
    renderApp();
    expect(await placeName('Pretoria')).toBeInTheDocument();
    expect(screen.getByText('Sunny', { selector: '.now-summary strong' })).toBeInTheDocument();
    expect(screen.getByText('Hang it out between 09:00 and 18:00.')).toBeInTheDocument();
    expect(await screen.findByText('Good', { selector: 'dd span' })).toBeInTheDocument();
  });

  it('searches with the keyboard, showing South African places first', async () => {
    const { user, fetchMock } = renderApp();
    await placeName('Pretoria');
    await user.type(screen.getByRole('combobox'), 'Mamelodi');
    const options = await screen.findAllByRole('option');
    expect(options[0]).toHaveTextContent('Gauteng, South Africa');
    await user.keyboard('{ArrowDown}{ArrowUp}{Enter}');
    expect(await placeName('Mamelodi')).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => url.searchParams.get('latitude') === '-25.71')).toBe(true);
  });

  it('takes the best match when Enter is pressed before suggestions show', async () => {
    const { user } = renderApp();
    await user.type(screen.getByRole('combobox'), 'Mamelodi{Enter}');
    expect(await placeName('Mamelodi')).toBeInTheDocument();
  });

  it('says so when a place does not exist', async () => {
    const { user } = renderApp({ 'geocoding-api.open-meteo.com': () => Response.json({}) });
    await user.type(screen.getByRole('combobox'), 'Qwxz');
    expect(await screen.findByText(/No place called “Qwxz”/)).toBeInTheDocument();
  });

  it('explains a failed forecast and recovers on retry', async () => {
    let broken = true;
    const { user } = renderApp({
      'api.open-meteo.com': () => (broken ? new Response('', { status: 503 }) : Response.json(forecastResponse())),
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('The weather for Pretoria did not load');
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await placeName('Pretoria')).toBeInTheDocument();
  });

  it('still shows the weather when air quality is down', async () => {
    renderApp({ 'air-quality-api.open-meteo.com': () => new Response('', { status: 500 }) });
    expect(await placeName('Pretoria')).toBeInTheDocument();
    expect(await screen.findByText('Not available')).toBeInTheDocument();
  });

  it('shows the hours and plan of the day you choose', async () => {
    const { user } = renderApp();
    await placeName('Pretoria');
    await user.click(screen.getByRole('button', { name: /^Thu/ }));
    expect(screen.getByRole('heading', { name: 'Plan for Thursday' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Thursday, hour by hour' })).toBeInTheDocument();
    expect(screen.getByText('Hang it out between 07:00 and 18:00.')).toBeInTheDocument();
  });

  it('switches units and remembers saved places', async () => {
    const { user } = renderApp();
    await placeName('Pretoria');
    await user.click(screen.getByRole('button', { name: 'Show temperatures in °F' }));
    expect(screen.getByText('76°', { selector: '.now-temperature' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save place' }));
    expect(within(screen.getByRole('navigation', { name: 'Saved places' })).getByText('Pretoria')).toBeInTheDocument();
    expect(localStorage.getItem('skysense:saved')).toContain('Pretoria');
  });

  it('starts normally when saved settings are damaged', async () => {
    localStorage.setItem('skysense:place', '{"name":5');
    localStorage.setItem('skysense:saved', '[{"id":1}]');
    renderApp();
    expect(await placeName('Pretoria')).toBeInTheDocument();
  });
});
