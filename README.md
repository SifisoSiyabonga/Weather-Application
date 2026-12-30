# SkySense

**Weather for South Africa and the world.** SkySense shows the weather now and for the next five days, for any city, town, kasi or province.

**[Open the live app](https://sifisosiyabonga.github.io/Weather-Application/)**

[![Test and publish](https://github.com/SifisoSiyabonga/Weather-Application/actions/workflows/deploy.yml/badge.svg)](https://github.com/SifisoSiyabonga/Weather-Application/actions/workflows/deploy.yml)

![SkySense showing the weather in Pretoria and a five-day forecast](docs/skysense.jpg)

## What it does

- **Finds your kasi.** South African provinces and places come first in search, and your location is shown by suburb or township name.
- **Keeps it simple.** Temperature, humidity, wind and five days, in one small card. The colour changes with the weather.
- **Works with a bad connection.** Install it on a phone or computer, and it shows the last forecast it loaded when you have no signal.
- **Works for everyone.** You can use it with a keyboard or a screen reader, and there is a light and a dark theme.

## Built with

| Tool | Used for |
|---|---|
| React 19 and TypeScript (strict) | The interface |
| TanStack Query | Loading, caching, retrying and refreshing data |
| Vite and a service worker | Fast builds, installing and offline use |
| Vitest and Testing Library | Tests for the logic and for the whole app |
| GitHub Actions and Pages | Testing every change and publishing it |

The weather comes from [Open-Meteo](https://open-meteo.com/), and place names from [OpenStreetMap](https://www.openstreetmap.org/copyright). Neither needs an API key, so there are no secrets in this project.

## Run it on your computer

You need Node.js 24 or newer.

```bash
git clone https://github.com/SifisoSiyabonga/Weather-Application.git
cd Weather-Application
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code for mistakes |
| `npm run build` | Checks the types and builds the app |

## How the code is organised

```text
src/
  api/         Talks to the weather and place services
  lib/         Plain functions: provinces, formatting, weather codes
  hooks/       Saved settings, location, theme, install
  components/  What you see on the screen
```

- **Provinces are built in.** The place service only knows towns, and one town in KwaZulu-Natal is called Mpumalanga. [`provinces.ts`](src/lib/provinces.ts) puts the real province first and uses the weather in its capital.
- **Location has a second try.** The app asks for precise GPS first, then accepts a rougher position, because GPS often fails indoors.
- **Your location is rounded** to about 100 metres before it is sent to the weather and place services. Your settings and last place stay on your device.

## About me

I'm Sifiso, a Computer Systems Engineering student in Pretoria. See more of my work on [my GitHub profile](https://github.com/SifisoSiyabonga).
