import { Dashboard } from './components/Dashboard';
import { SearchBox } from './components/SearchBox';
import { useInstall } from './hooks/useInstall';
import { useMyLocation } from './hooks/useMyLocation';
import { useStored } from './hooks/useStored';
import { useTheme } from './hooks/useTheme';
import type { Place, Unit } from './types';

const PRETORIA: Place = { id: '964137', name: 'Pretoria', region: 'Gauteng, South Africa', latitude: -25.74486, longitude: 28.18783 };
const MAX_SAVED = 8;

const isPlace = (value: unknown): value is Place => {
  const place = value as Place | null;
  return typeof place?.id === 'string' && typeof place.name === 'string' && typeof place.region === 'string'
    && typeof place.latitude === 'number' && typeof place.longitude === 'number';
};
const isPlaces = (value: unknown): value is Place[] => Array.isArray(value) && value.every(isPlace);
const isUnit = (value: unknown): value is Unit => value === 'C' || value === 'F';

export function App() {
  const [place, setPlace] = useStored('skysense:place', PRETORIA, isPlace);
  const [savedPlaces, setSavedPlaces] = useStored<Place[]>('skysense:saved', [], isPlaces);
  const [unit, setUnit] = useStored<Unit>('skysense:unit', 'C', isUnit);
  const { theme, toggleTheme } = useTheme();
  const install = useInstall();
  const location = useMyLocation(setPlace);
  const saved = savedPlaces.some((item) => item.id === place.id);

  function show(next: Place) {
    location.clearError();
    setPlace(next);
  }

  function toggleSaved() {
    setSavedPlaces(saved ? savedPlaces.filter((item) => item.id !== place.id) : [place, ...savedPlaces].slice(0, MAX_SAVED));
  }

  return (
    <>
      <header className="top">
        <p className="brand">SkySense</p>
        <SearchBox onSelect={show} />
        <button type="button" className="locate" onClick={location.find} disabled={location.finding}>
          {location.finding ? 'Finding you…' : 'Use my location'}
        </button>
        <div className="settings">
          <button type="button" onClick={() => setUnit(unit === 'C' ? 'F' : 'C')} aria-label={`Show temperatures in °${unit === 'C' ? 'F' : 'C'}`}>
            °{unit}
          </button>
          <button type="button" onClick={toggleTheme} aria-label={`Use the ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          {install && <button type="button" onClick={install}>Install app</button>}
        </div>
      </header>
      <main>
        {location.error && <p className="notice" role="alert">{location.error}</p>}
        {savedPlaces.length > 0 && (
          <nav className="saved" aria-label="Saved places">
            {savedPlaces.map((item) => (
              <button key={item.id} type="button" aria-current={item.id === place.id || undefined} onClick={() => show(item)}>
                {item.name}
              </button>
            ))}
          </nav>
        )}
        <Dashboard key={place.id} place={place} unit={unit} saved={saved} onToggleSaved={toggleSaved} />
      </main>
      <footer>
        <p>
          Weather and air quality by <a href="https://open-meteo.com/">Open-Meteo</a>. Place names ©{' '}
          <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.
        </p>
        <p>Built by <a href="https://github.com/SifisoSiyabonga">Sifiso</a> in Pretoria.</p>
      </footer>
    </>
  );
}
