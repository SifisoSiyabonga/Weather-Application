const API_KEY = "d574b8c0d215b79ee5c91468fe405659";

// DOM Elements
const cityInput = document.getElementById("cityInput");
const citySuggestions = document.getElementById("citySuggestions");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");

const loadingEl = document.getElementById("loading");
const errorMsgEl = document.getElementById("errorMsg");
const weatherDisplay = document.getElementById("weatherDisplay");
const forecastSection = document.getElementById("forecastSection");

const cityNameEl = document.getElementById("cityName");
const localTimeEl = document.getElementById("localTime");
const weatherIconEl = document.getElementById("weatherIcon");
const temperatureEl = document.getElementById("temperature");
const weatherConditionEl = document.getElementById("weatherCondition");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("windSpeed");
const forecastGrid = document.getElementById("forecastGrid");

// Global variable to hold the live ticking clock interval
let clockInterval = null;

// Event Listeners
searchBtn.addEventListener("click", handleSearch);
locationBtn.addEventListener("click", handleGeolocation);
themeToggleBtn.addEventListener("click", toggleTheme);

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleSearch();
});

// Dynamic Autocomplete Listener
cityInput.addEventListener("input", handleDynamicAutocomplete);

// -------------------------------------------------------------
// 1. Dark Mode Toggle Logic
// -------------------------------------------------------------
function toggleTheme() {
  const body = document.body;
  if (body.classList.contains("dark-theme")) {
    body.classList.remove("dark-theme");
    body.classList.add("light-theme");
    themeToggleBtn.textContent = "🌙";
  } else {
    body.classList.remove("light-theme");
    body.classList.add("dark-theme");
    themeToggleBtn.textContent = "☀️";
  }
}

// -------------------------------------------------------------
// 2. Geolocation API ("Use My Location")
// -------------------------------------------------------------
function handleGeolocation() {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  showLoading(true);
  hideError();
  hideWeatherData();

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetchWeatherByCoords(lat, lon);
    },
    (error) => {
      showLoading(false);
      showError("Unable to retrieve your location. Please grant location permissions.");
    }
  );
}

// -------------------------------------------------------------
// 3. Dynamic Kasi/City Autocomplete (OpenWeather Geocoding API)
// -------------------------------------------------------------
let debounceTimer;

function handleDynamicAutocomplete() {
  const query = cityInput.value.trim();

  citySuggestions.innerHTML = "";

  if (query.length < 3) return;

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    try {
      // Prioritize South African towns/kasis by appending ZA if not specified
      const searchQuery = query.toLowerCase().includes("za") ? query : `${query}, ZA`;
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchQuery)}&limit=8&appid=${API_KEY}`;

      const res = await fetch(geoUrl);
      if (!res.ok) return;

      const locations = await res.json();
      citySuggestions.innerHTML = "";

      locations.forEach((place) => {
        const option = document.createElement("option");
        const stateInfo = place.state ? `, ${place.state}` : "";
        option.value = `${place.name}${stateInfo}, ${place.country}`;
        citySuggestions.appendChild(option);
      });
    } catch (error) {
      // Ignore background autocomplete errors
    }
  }, 300);
}

// -------------------------------------------------------------
// 4. Fetch Weather Functions
// -------------------------------------------------------------
function handleSearch() {
  let city = cityInput.value.trim();
  if (city) {
    // Default search to ZA if no country code provided
    if (!city.toLowerCase().includes(", za") && !city.toLowerCase().includes(", south africa")) {
      city = `${city}, ZA`;
    }
    fetchWeatherData(city);
  }
}

async function fetchWeatherData(city) {
  showLoading(true);
  hideError();
  hideWeatherData();

  try {
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl)
    ]);

    if (!currentRes.ok) {
      throw new Error("Location not found. Please check your spelling.");
    }

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    displayCurrentWeather(currentData);
    displayForecast(forecastData);
  } catch (error) {
    showError(error.message);
  } finally {
    showLoading(false);
  }
}

async function fetchWeatherByCoords(lat, lon) {
  try {
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl)
    ]);

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    displayCurrentWeather(currentData);
    displayForecast(forecastData);
  } catch (error) {
    showError("Failed to fetch weather for your location.");
  } finally {
    showLoading(false);
  }
}

// -------------------------------------------------------------
// 5. Rendering & Live Ticking Clock (HH:MM:SS)
// -------------------------------------------------------------
function displayCurrentWeather(data) {
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  temperatureEl.textContent = Math.round(data.main.temp);
  weatherConditionEl.textContent = data.weather[0].description;
  humidityEl.textContent = `${data.main.humidity}%`;
  windSpeedEl.textContent = `${data.wind.speed} m/s`;

  // Start live ticking clock
  startLiveClock(data.timezone);

  // Set weather icon
  const iconCode = data.weather[0].icon;
  weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  // Update background styling
  updateDynamicBackground(data.weather[0].main);

  weatherDisplay.classList.remove("hidden");
}

function startLiveClock(timezoneOffsetInSeconds) {
  if (clockInterval) {
    clearInterval(clockInterval);
  }

  function updateClock() {
    const now = new Date();
    const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
    const targetCityDate = new Date(utcTime + timezoneOffsetInSeconds * 1000);

    localTimeEl.textContent = targetCityDate.toLocaleTimeString([], {
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  updateClock();
  clockInterval = setInterval(updateClock, 1000);
}

function updateDynamicBackground(condition) {
  const body = document.body;
  
  body.classList.remove("clear-sky", "clouds", "rain", "snow", "thunderstorm", "default-bg");

  const weatherMain = condition.toLowerCase();

  if (weatherMain.includes("clear")) {
    body.classList.add("clear-sky");
  } else if (weatherMain.includes("cloud")) {
    body.classList.add("clouds");
  } else if (weatherMain.includes("rain") || weatherMain.includes("drizzle")) {
    body.classList.add("rain");
  } else if (weatherMain.includes("snow")) {
    body.classList.add("snow");
  } else if (weatherMain.includes("thunder")) {
    body.classList.add("thunderstorm");
  } else {
    body.classList.add("default-bg");
  }
}

function displayForecast(data) {
  forecastGrid.innerHTML = "";

  const dailyForecasts = data.list.filter((item) =>
    item.dt_txt.includes("12:00:00")
  );

  dailyForecasts.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dayName = date.toLocaleDateString([], { weekday: "short" });
    const temp = Math.round(item.main.temp);
    const icon = item.weather[0].icon;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <strong>${dayName}</strong>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="icon">
      <span>${temp}°C</span>
    `;

    forecastGrid.appendChild(card);
  });

  forecastSection.classList.remove("hidden");
}

// UI State Helpers
function showLoading(isLoading) {
  loadingEl.classList.toggle("hidden", !isLoading);
}

function showError(msg) {
  errorMsgEl.textContent = msg;
  errorMsgEl.classList.remove("hidden");
}

function hideError() {
  errorMsgEl.classList.add("hidden");
}

function hideWeatherData() {
  weatherDisplay.classList.add("hidden");
  forecastSection.classList.add("hidden");
  if (clockInterval) clearInterval(clockInterval);
}