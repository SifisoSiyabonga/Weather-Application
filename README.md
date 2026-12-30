# 🌤️ SkySense

A simple weather app that shows the weather now and a 5-day forecast for any city.

**[Open the live app](https://sifisosiyabonga.github.io/Weather-Application/)**

<img src="images/skysense.jpg" alt="SkySense showing the weather in Pretoria with a 5-day forecast" width="348">

## Features

- 🔍 Search for any city, with suggestions as you type
- 📍 Use your location to see the weather where you are, with your suburb or kasi name
- 🌡️ See the temperature, humidity and wind speed
- 📅 See a 5-day forecast
- 🕒 See the local time in the city you searched
- 🎨 The background changes with the weather
- 🌙 Switch to dark mode
- 📱 Install it on a phone or computer like a normal app

## Built with

- HTML, CSS and JavaScript
- [OpenWeather](https://openweathermap.org/) for the weather and city search
- [OpenStreetMap](https://www.openstreetmap.org/copyright) for suburb and kasi names

## Install it

- **Android or computer (Chrome or Edge):** open the live app and press **📲 Install app**.
- **iPhone:** open the live app in Safari, then **Share → Add to Home Screen**.

The app opens without internet, but it needs a connection to load the weather.

## Run it on your computer

```bash
git clone https://github.com/SifisoSiyabonga/Weather-Application.git
```

Then open `index.html` in your browser. To use your own free OpenWeather key, change `API_KEY` at the top of `js/script.js`.

## Files

```text
index.html       The page
css/style.css    The design
js/script.js     How the app works
js/pwa.js        The Install button
manifest.json    The app's name and icons, used when installing
sw.js            Lets the app be installed and open offline
images/          The app icons and the picture in this README
```

## About me

I'm Sifiso, a Computer Systems Engineering student in Pretoria. See more of my work on [my GitHub profile](https://github.com/SifisoSiyabonga).
