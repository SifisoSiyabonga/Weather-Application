import type { Place } from '../types';

// The place service only knows towns, and some towns share a province's name.
// A province is too big for one forecast, so each one uses its capital.
const PROVINCES: [name: string, capital: string, latitude: number, longitude: number, alias?: string][] = [
  ['Eastern Cape', 'Bhisho', -32.8472, 27.4422],
  ['Free State', 'Bloemfontein', -29.1211, 26.214],
  ['Gauteng', 'Johannesburg', -26.2023, 28.0436],
  ['KwaZulu-Natal', 'Pietermaritzburg', -29.6006, 30.3794, 'kzn'],
  ['Limpopo', 'Polokwane', -23.9045, 29.4689],
  ['Mpumalanga', 'Mbombela', -25.4745, 30.9703],
  ['North West', 'Mahikeng', -25.8653, 25.6442],
  ['Northern Cape', 'Kimberley', -28.7323, 24.7623],
  ['Western Cape', 'Cape Town', -33.9258, 18.4232],
];

const simplify = (text: string) => text.trim().toLowerCase().replace(/[\s-]+/g, ' ');

/** Provinces with a word that starts with what was typed. */
export function findProvinces(search: string): Place[] {
  const typed = simplify(search);
  if (typed.length < 2) return [];
  return PROVINCES
    .filter(([name, , , , alias]) => ` ${simplify(name)}`.includes(` ${typed}`) || alias === typed)
    .map(([name, capital, latitude, longitude]) => ({
      id: `province:${name}`,
      name,
      region: `Province of South Africa, weather in ${capital}`,
      latitude,
      longitude,
    }));
}
