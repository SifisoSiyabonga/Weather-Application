const API_KEY = "d574b8c0d215b79ee5c91468fe405659";

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const themeToggle = document.getElementById("theme-toggle");
const suggestionsBox = document.getElementById("suggestions");
const weatherDisplay = document.getElementById("weather-display");

let clockInterval = null;

// Helper function to return emojis based on weather condition
function getWeatherEmoji(condition) {
  if (!condition) return "🌈";
  const weather = condition.toLowerCase();

  if (weather.includes("clear")) return "☀️";
  if (weather.includes("cloud")) return "☁️";
  if (weather.includes("rain") || weather.includes("drizzle")) return "🌧️";
  if (weather.includes("snow")) return "❄️";
  if (weather.includes("thunder")) return "⛈️";
  if (weather.includes("mist") || weather.includes("fog")) return "🌫️";
  return "🌤️";
}

// Initial Setup
document.addEventListener("DOMContentLoaded", () => {
  updateDynamicBackground(null);
});

// Dark Mode Toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
});

// Search Actions
searchBtn.addEventListener("click", () => handleSearch(cityInput.value));
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleSearch(cityInput.value);
});

// Autocomplete Suggestions
cityInput.addEventListener("input", async () => {
  const query = cityInput.value.trim();
  if (query.length < 3) {
    suggestionsBox.innerHTML = "";
    return;
  }

  try {
    const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`);
    const data = await res.json();
    
    suggestionsBox.innerHTML = "";
    data.forEach(item => {
      const div = document.createElement("div");
      div.className = "suggestion-item";
      div.textContent = `${item.name}${item.state ? ', ' + item.state : ''}, ${item.country}`;
      div.addEventListener("click", () => {
        cityInput.value = item.name;
        suggestionsBox.innerHTML = "";
        fetchWeatherByCoords(item.lat, item.lon, item.name);
      });
      suggestionsBox.appendChild(div);
    });
  } catch (err) {
    console.error("Autocomplete error:", err);
  }
});

// GPS Location with High Accuracy Settings
locationBtn.addEventListener("click", () => {
  suggestionsBox.innerHTML = "";

  if (navigator.geolocation) {
    weatherDisplay.classList.remove("hidden");
    document.getElementById("weather-description").textContent = "⏳ Fetching precise location...";

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.error("Geolocation error:", err);
        let errorMsg = "Unable to retrieve location.";
        if (err.code === err.PERMISSION_DENIED) {
          errorMsg = "Location access was denied. Please check browser permissions.";
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          errorMsg = "Location information is unavailable.";
        } else if (err.code === err.TIMEOUT) {
          errorMsg = "Location request timed out.";
        }
        alert(errorMsg);
        document.getElementById("weather-description").textContent = "";
      },
      {
        enableHighAccuracy: true, // Uses GPS hardware if available
        timeout: 10000,           // Wait up to 10 seconds for precise fix
        maximumAge: 0             // Always request real-time location
      }
    );
  } else {
    alert("Geolocation is not supported by your browser.");
  }
});

async function handleSearch(query) {
  if (!query.trim()) return;
  suggestionsBox.innerHTML = "";
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${query}&units=metric&appid=${API_KEY}`);
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();
    renderWeather(data);
    fetchForecast(data.coord.lat, data.coord.lon);
  } catch (err) {
    alert(err.message);
  }
}

async function fetchWeatherByCoords(lat, lon, overrideName = null) {
  try {
    // 1. Fetch current weather data from OpenWeather
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
    const data = await res.json();

    // 2. Resolve exact kasi/suburb using OpenStreetMap (No API Key Required)
    if (overrideName) {
      data.name = overrideName;
    } else {
      try {
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`,
          {
            headers: {
              "User-Agent": "WeatherApp/1.0"
            }
          }
        );
        const geoData = await geoRes.json();

        if (geoData && geoData.address) {
          const addr = geoData.address;
          // Look specifically for South African kasi / township / suburb names
          const localName = 
            addr.suburb || 
            addr.township || 
            addr.neighbourhood || 
            addr.residential || 
            addr.town || 
            addr.city;

          if (localName) {
            data.name = localName;
          }
        }
      } catch (geoErr) {
        console.warn("Could not fetch exact kasi name, falling back to weather station name.", geoErr);
      }
    }

    renderWeather(data);
    fetchForecast(lat, lon);
  } catch (err) {
    console.error("Error fetching weather by coords:", err);
    alert("Error fetching weather data.");
  }
}

function renderWeather(data) {
  weatherDisplay.classList.remove("hidden");
  document.getElementById("city-name").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("temperature").textContent = Math.round(data.main.temp);
  
  // Displays emoji alongside condition description
  const emoji = getWeatherEmoji(data.weather[0].main);
  document.getElementById("weather-description").textContent = `${emoji} ${data.weather[0].description}`;
  
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("wind-speed").textContent = `${data.wind.speed} m/s`;

  updateDynamicBackground(data.weather[0].main);
  startLiveClock(data.timezone);
}

async function fetchForecast(lat, lon) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
    const data = await res.json();
    
    const list = document.getElementById("forecast-list");
    list.innerHTML = "";

    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));
    dailyData.forEach(day => {
      const date = new Date(day.dt * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      const emoji = getWeatherEmoji(day.weather[0].main);
      
      const div = document.createElement("div");
      div.className = "forecast-item";
      div.innerHTML = `<span>${date}</span><span>${Math.round(day.main.temp)}°C</span><span>${emoji}</span>`;
      list.appendChild(div);
    });
  } catch (err) {
    console.error("Forecast error:", err);
  }
}

function startLiveClock(timezoneOffset) {
  if (clockInterval) clearInterval(clockInterval);

  function update() {
    const now = new Date();
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
    const localTime = new Date(utcTime + (timezoneOffset * 1000));
    document.getElementById("local-clock").textContent = localTime.toLocaleTimeString();
  }

  update();
  clockInterval = setInterval(update, 1000);
}

function updateDynamicBackground(condition) {
  const body = document.body;
  body.classList.remove("clear-sky", "clouds", "rain", "snow", "thunderstorm", "default-bg");

  if (!condition) {
    body.classList.add("default-bg");
    return;
  }

  const weather = condition.toLowerCase();
  if (weather.includes("clear")) body.classList.add("clear-sky");
  else if (weather.includes("cloud")) body.classList.add("clouds");
  else if (weather.includes("rain") || weather.includes("drizzle")) body.classList.add("rain");
  else if (weather.includes("snow")) body.classList.add("snow");
  else if (weather.includes("thunder")) body.classList.add("thunderstorm");
  else body.classList.add("default-bg");
}