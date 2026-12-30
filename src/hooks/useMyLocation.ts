import { useState } from 'react';
import { placeAt } from '../api/places';
import type { Place } from '../types';

const MESSAGES: Record<number, string> = {
  1: 'Location is blocked for this site. Allow it in your browser, or search for your area.',
  2: 'Your device could not find its location. Search for your area instead.',
  3: 'Finding your location took too long. Try again, or search for your area.',
};

export function useMyLocation(onFound: (place: Place) => void) {
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function find() {
    if (!navigator.geolocation) {
      setError('This browser cannot share your location. Search for your area instead.');
      return;
    }
    setFinding(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const place = await placeAt(coords.latitude, coords.longitude);
        setFinding(false);
        onFound(place);
      },
      ({ code }) => {
        setFinding(false);
        setError(MESSAGES[code] ?? MESSAGES[2]!);
      },
      { timeout: 12_000, maximumAge: 5 * 60 * 1000 },
    );
  }

  return { find, finding, error, clearError: () => setError(null) };
}
