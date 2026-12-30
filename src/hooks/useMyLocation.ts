import { useState } from 'react';
import { placeAt } from '../api/places';
import type { Place } from '../types';

const BLOCKED = 1;
const MESSAGES: Record<number, string> = {
  [BLOCKED]: 'Location is blocked for this site. Press the symbol next to the web address, allow Location, then try again.',
  2: 'Your device could not find its location. Check that location is on in your device settings, or search for your area.',
  3: 'Finding your location took too long. Try again, or search for your area.',
};

const position = (options: PositionOptions) =>
  new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options));

/** Tries precise GPS first. Indoors or on a computer that can fail, so it then accepts a rougher position. */
async function currentPosition() {
  try {
    return await position({ enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 });
  } catch (error) {
    if ((error as GeolocationPositionError).code === BLOCKED) throw error;
    return position({ enableHighAccuracy: false, timeout: 15_000, maximumAge: 10 * 60_000 });
  }
}

export function useMyLocation(onFound: (place: Place) => void) {
  const [finding, setFinding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function find() {
    if (!navigator.geolocation) {
      setError('This browser cannot share your location. Search for your area instead.');
      return;
    }
    setFinding(true);
    setError(null);
    try {
      const { coords } = await currentPosition();
      onFound(await placeAt(coords.latitude, coords.longitude));
    } catch (failure) {
      setError(MESSAGES[(failure as GeolocationPositionError).code] ?? MESSAGES[2]!);
    } finally {
      setFinding(false);
    }
  }

  return { find, finding, error, clearError: () => setError(null) };
}
