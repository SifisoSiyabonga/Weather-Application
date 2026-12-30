import { findProvinces } from '../lib/provinces';
import type { Place } from '../types';
import { getJson } from './http';

interface SearchResponse {
  results?: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
    admin2?: string;
  }[];
}

/** Finds places by name: provinces first, then South African towns, then the rest of the world. */
export async function searchPlaces(name: string, signal?: AbortSignal): Promise<Place[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search = new URLSearchParams({ name, count: '10', language: 'en' }).toString();
  const provinces = findProvinces(name);
  const { results = [] } = await getJson<SearchResponse>(url, signal).catch((error: unknown) => {
    // Provinces are built in, so they can still be offered when the service is down.
    if (provinces.length > 0) return {} as SearchResponse;
    throw error;
  });
  const isLocal = (code?: string) => (code === 'ZA' ? 0 : 1);
  const towns = results
    .toSorted((a, b) => isLocal(a.country_code) - isLocal(b.country_code))
    .map((r) => ({
      id: String(r.id),
      name: r.name,
      region: [r.admin2, r.admin1, r.country].filter((part) => part && part !== r.name).join(', '),
      latitude: r.latitude,
      longitude: r.longitude,
    }));
  return [...provinces, ...towns].slice(0, 6);
}

interface ReverseResponse {
  address?: Partial<Record<'suburb' | 'township' | 'neighbourhood' | 'town' | 'village' | 'city' | 'state' | 'country', string>>;
}

/** Names the suburb, kasi or town at a position. */
export async function placeAt(latitude: number, longitude: number, signal?: AbortSignal): Promise<Place> {
  // Three decimals is about 100 metres: enough to name the right kasi, without sharing an exact address.
  const lat = Number(latitude.toFixed(3));
  const lon = Number(longitude.toFixed(3));
  const place: Place = { id: `here:${lat},${lon}`, name: 'My location', region: '', latitude: lat, longitude: lon };
  try {
    const url = new URL('https://nominatim.openstreetmap.org/reverse');
    url.search = new URLSearchParams({
      format: 'jsonv2', lat: String(lat), lon: String(lon), zoom: '16', addressdetails: '1', 'accept-language': 'en',
    }).toString();
    const { address = {} } = await getJson<ReverseResponse>(url, signal);
    // Some areas are only labelled with a voting ward, which nobody uses as a place name.
    if (/\bward\b/i.test(address.suburb ?? '')) delete address.suburb;
    const name = address.suburb ?? address.township ?? address.neighbourhood ?? address.town ?? address.village ?? address.city;
    if (!name) return place;
    const region = [address.city, address.state, address.country].filter((part) => part && part !== name).join(', ');
    return { ...place, name, region };
  } catch {
    // The forecast works without a name, so a failed lookup should not stop it.
    return place;
  }
}
