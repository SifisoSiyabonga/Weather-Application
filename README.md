# SkySense

**Weather you can plan your day around.** SkySense shows the forecast for any city, town or kasi, then tells you the best hours to hang out your washing, light a braai or go for a run.

**[Open the live app](https://sifisosiyabonga.github.io/Weather-Application/)**

[![Test and publish](https://github.com/SifisoSiyabonga/Weather-Application/actions/workflows/deploy.yml/badge.svg)](https://github.com/SifisoSiyabonga/Weather-Application/actions/workflows/deploy.yml)

![SkySense showing the weather in Pretoria, a plan for the day, an hourly chart and a seven-day forecast](docs/skysense.jpg)

## What it does

- **Plans your day.** It looks at rain, wind, humidity, sun strength and thunderstorms hour by hour, and finds the longest stretch that suits each activity.
- **Finds your kasi.** South African places come first in search, and your location is shown by suburb or township name.
- **Shows seven days.** Choose a day to see its hourly chart and its plan.
- **Works with a bad connection.** Install it on a phone or computer, and it shows the last forecast it loaded when you have no signal.
- **Works for everyone.** You can use it with a keyboard or a screen reader, every chart has a table version, and there is a light and a dark theme.

## Built with

| Tool | Used for |
|---|---|
| React 19 and TypeScript (strict) | The interface |
| TanStack Query | Loading, caching, retrying and refreshing data |
| Vite and a service worker | Fast builds, installing and offline use |
| Vitest and Testing Library | Tests for the logic and for the whole app |
| GitHub Actions and Pages | Testing every change and publishing it |

The weather and air quality come from [Open-Meteo](https://open-meteo.com/), and place names from [OpenStreetMap](https://www.openstreetmap.org/copyright). Neither needs an API key, so there are no secrets in this project.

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
  lib/         Plain functions: the day planner, formatting, weather codes
  hooks/       Saved settings, location, theme, install
  components/  What you see on the screen
```

- **The planner is separate from the screen.** [`planner.ts`](src/lib/planner.ts) takes a list of hours and returns advice, which makes it easy to test and easy to add new activities.
- **Temperature and rain have their own charts.** They use different units, so putting them on one chart would be misleading.
- **Your location is rounded** to about a kilometre before it is sent to the weather and place services. Settings and saved places stay on your device.

## About me

I'm Sifiso, a Computer Systems Engineering student in Pretoria. See more of my work on [my GitHub profile](https://github.com/SifisoSiyabonga).
