import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
    return Response.json(forecastResponse());
  });
  vi.stubGlobal('fetch', fetchMock);
  render(<QueryClientProvider client={createQueryClient(0)}><App /></QueryClientProvider>);
  return { user: userEvent.setup(), fetchMock };
}

const placeName = (name: string) => screen.findByRole('heading', { level: 1, name });

describe('App', () => {
  it('opens on Pretoria with the weather', async () => {
    renderApp();
    expect(await placeName('Pretoria')).toBeInTheDocument();
    expect(screen.getByText('Sunny', { selector: '.now-summary strong' })).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
    expect(screen.getByText('9 km/h')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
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

  it('offers a province before a town with the same name', async () => {
    const { user } = renderApp({
      'geocoding-api.open-meteo.com': () => Response.json({
        results: [{ id: 9, name: 'Mpumalanga', latitude: -29.8, longitude: 30.6, country: 'South Africa', country_code: 'ZA', admin1: 'KwaZulu-Natal' }],
      }),
    });
    await user.type(screen.getByRole('combobox'), 'Mpumalanga');
    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      'MpumalangaProvince of South Africa, weather in Mbombela',
      'MpumalangaKwaZulu-Natal, South Africa',
    ]);
  });

  describe('use my location', () => {
    const address = { 'nominatim.openstreetmap.org': () => Response.json({ address: { suburb: 'Soshanguve', state: 'Gauteng' } }) };
    const found = { coords: { latitude: -25.5312, longitude: 28.1034 } };

    function stubLocation(answer: (options: PositionOptions) => typeof found | { code: number }) {
      const getCurrentPosition = vi.fn((resolve: (p: unknown) => void, reject: (e: unknown) => void, options: PositionOptions) => {
        const result = answer(options);
        if ('code' in result) reject(result);
        else resolve(result);
      });
      Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
      return getCurrentPosition;
    }

    afterEach(() => { Reflect.deleteProperty(navigator, 'geolocation'); });

    it('falls back to a rougher position when precise GPS fails', async () => {
      const ask = stubLocation((options) => (options.enableHighAccuracy ? { code: 3 } : found));
      const { user } = renderApp(address);
      await user.click(screen.getByRole('button', { name: 'Use my location' }));
      expect(await placeName('Soshanguve')).toBeInTheDocument();
      expect(ask).toHaveBeenCalledTimes(2);
    });

    it('uses the kasi name instead of a voting ward', async () => {
      stubLocation(() => found);
      const { user } = renderApp({
        'nominatim.openstreetmap.org': () => Response.json({ address: { suburb: 'Tshwane Ward 23', town: 'Mamelodi', state: 'Gauteng' } }),
      });
      await user.click(screen.getByRole('button', { name: 'Use my location' }));
      expect(await placeName('Mamelodi')).toBeInTheDocument();
    });

    it('explains what to do when location is blocked, and does not ask twice', async () => {
      const ask = stubLocation(() => ({ code: 1 }));
      const { user } = renderApp(address);
      await user.click(screen.getByRole('button', { name: 'Use my location' }));
      expect(await screen.findByText(/Location is blocked/)).toBeInTheDocument();
      expect(ask).toHaveBeenCalledTimes(1);
    });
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

  it('remembers the last place', async () => {
    const { user } = renderApp();
    await user.type(screen.getByRole('combobox'), 'Mamelodi{Enter}');
    await placeName('Mamelodi');
    expect(localStorage.getItem('skysense:place')).toContain('Mamelodi');
  });

  it('starts normally when saved settings are damaged', async () => {
    localStorage.setItem('skysense:place', '{"name":5');
    renderApp();
    expect(await placeName('Pretoria')).toBeInTheDocument();
  });
});
