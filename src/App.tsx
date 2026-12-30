import { SearchBox } from './components/SearchBox';
import { Weather } from './components/Weather';
import { useInstall } from './hooks/useInstall';
import { useMyLocation } from './hooks/useMyLocation';
import { useStored } from './hooks/useStored';
import { useTheme } from './hooks/useTheme';
import type { Place } from './types';

const PRETORIA: Place = { id: '964137', name: 'Pretoria', region: 'Gauteng, South Africa', latitude: -25.74486, longitude: 28.18783 };

const isPlace = (value: unknown): value is Place => {
  const place = value as Place | null;
  return typeof place?.id === 'string' && typeof place.name === 'string' && typeof place.region === 'string'
    && typeof place.latitude === 'number' && typeof place.longitude === 'number';
};

export function App() {
  const [place, setPlace] = useStored('skysense:place', PRETORIA, isPlace);
  const { theme, toggleTheme } = useTheme();
  const install = useInstall();
  const location = useMyLocation(setPlace);

  function show(next: Place) {
    location.clearError();
    setPlace(next);
  }

  return (
    <>
      <header>
        <p className="brand">SkySense</p>
        {install && <button type="button" className="install" onClick={install}>Install app</button>}
        <button type="button" className="icon-button" onClick={toggleTheme} aria-label={`Use the ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {theme === 'dark'
              ? <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.400M6.4 17.6 5 19" />
              : <path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500Z" />}
          </svg>
        </button>
      </header>
      <main>
        <div className="find">
          <SearchBox onSelect={show} />
          <button
            type="button"
            className="icon-button locate"
            onClick={() => void location.find()}
            disabled={location.finding}
            aria-label="Use my location"
            title="Use my location"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.500s7-6.3 7-11.500a7 7 0 1 0-14 0c0 5.2 7 11.5 7 11.500Z" /><circle cx="12" cy="10" r="2.5" />
            </svg>
          </button>
        </div>
        {location.finding && <p className="notice" role="status">Finding your location. If your browser asks, choose Allow.</p>}
        {location.error && <p className="notice" role="alert">{location.error}</p>}
        <Weather key={place.id} place={place} />
      </main>
      <footer>
        <p>Weather by <a href="https://open-meteo.com/">Open-Meteo</a>. Places © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p>
        <p>Built by <a href="https://github.com/SifisoSiyabonga">Sifiso</a> in Pretoria.</p>
      </footer>
    </>
  );
}
