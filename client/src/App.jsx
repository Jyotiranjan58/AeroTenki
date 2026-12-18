import { useEffect, useState } from "react";

import ApiStatus from "./components/ApiStatus";
import LocationSearch from "./components/LocationSearch";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import WeatherDetails from "./components/WeatherDetails";
import WeatherInsights from "./components/WeatherInsights";
import WeatherSettings from "./components/WeatherSettings";
import FavoriteLocations from "./components/FavoriteLocations";

import { getWeather } from "./services/weatherApi";

const WEATHER_CODES = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "🌥️" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Depositing rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Moderate drizzle", icon: "🌦️" },
  55: { label: "Dense drizzle", icon: "🌧️" },
  56: { label: "Freezing drizzle", icon: "🌧️" },
  57: { label: "Dense freezing drizzle", icon: "🌧️" },
  61: { label: "Slight rain", icon: "🌧️" },
  63: { label: "Moderate rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  66: { label: "Freezing rain", icon: "🌧️" },
  67: { label: "Heavy freezing rain", icon: "🌧️" },
  71: { label: "Slight snowfall", icon: "🌨️" },
  73: { label: "Moderate snowfall", icon: "🌨️" },
  75: { label: "Heavy snowfall", icon: "🌨️" },
  77: { label: "Snow grains", icon: "🌨️" },
  80: { label: "Slight rain showers", icon: "🌦️" },
  81: { label: "Moderate rain showers", icon: "🌧️" },
  82: { label: "Violent rain showers", icon: "⛈️" },
  85: { label: "Slight snow showers", icon: "🌨️" },
  86: { label: "Heavy snow showers", icon: "🌨️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm with hail", icon: "⛈️" },
  99: { label: "Heavy thunderstorm with hail", icon: "⛈️" },
};

function getWeatherInfo(code) {
  return (
    WEATHER_CODES[code] || {
      label: "Weather unavailable",
      icon: "🌡️",
    }
  );
}

const DEFAULT_WEATHER_SETTINGS = {
  temperatureUnit: "celsius",
  windSpeedUnit: "kmh",
  precipitationUnit: "mm",
};

function getSavedSettings() {
  try {
    const saved = localStorage.getItem("aerotenki-weather-settings");

    if (!saved) return DEFAULT_WEATHER_SETTINGS;

    const parsed = JSON.parse(saved);

    return {
      temperatureUnit: ["celsius", "fahrenheit"].includes(
        parsed.temperatureUnit,
      )
        ? parsed.temperatureUnit
        : "celsius",

      windSpeedUnit: ["kmh", "mph", "ms"].includes(parsed.windSpeedUnit)
        ? parsed.windSpeedUnit
        : "kmh",

      precipitationUnit: ["mm", "inch"].includes(parsed.precipitationUnit)
        ? parsed.precipitationUnit
        : "mm",
    };
  } catch {
    return DEFAULT_WEATHER_SETTINGS;
  }
}

const SAKURA_PETALS = [
  { left: 7, size: 9, duration: 19, delay: -7 },
  { left: 18, size: 12, duration: 23, delay: -14 },
  { left: 31, size: 8, duration: 18, delay: -3 },
  { left: 44, size: 10, duration: 22, delay: -11 },
  { left: 58, size: 8, duration: 20, delay: -16 },
  { left: 69, size: 12, duration: 24, delay: -5 },
  { left: 81, size: 9, duration: 19, delay: -12 },
  { left: 93, size: 11, duration: 22, delay: -2 },
];

function SakuraDecorations() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        className="sakura-branch sakura-branch-left"
        viewBox="0 0 320 300"
        fill="none"
      >
        <path
          d="M-18 286 C48 236 72 191 113 150 C151 113 198 92 274 13 M93 169 C76 125 67 88 72 36 M158 112 C151 78 165 51 194 28 M203 82 C239 83 264 99 293 125"
          stroke="#c99ab9"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g fill="#d99abb" opacity="0.8">
          <ellipse
            cx="67"
            cy="48"
            rx="7"
            ry="15"
            transform="rotate(-28 67 48)"
          />
          <ellipse
            cx="83"
            cy="47"
            rx="7"
            ry="15"
            transform="rotate(34 83 47)"
          />
          <ellipse cx="72" cy="29" rx="7" ry="15" transform="rotate(5 72 29)" />
          <circle cx="73" cy="44" r="4" fill="#f2c8dc" />
          <ellipse
            cx="190"
            cy="28"
            rx="7"
            ry="15"
            transform="rotate(-28 190 28)"
          />
          <ellipse
            cx="207"
            cy="29"
            rx="7"
            ry="15"
            transform="rotate(34 207 29)"
          />
          <ellipse
            cx="199"
            cy="11"
            rx="7"
            ry="15"
            transform="rotate(5 199 11)"
          />
          <circle cx="199" cy="27" r="4" fill="#f2c8dc" />
          <ellipse
            cx="277"
            cy="119"
            rx="7"
            ry="15"
            transform="rotate(-28 277 119)"
          />
          <ellipse
            cx="294"
            cy="120"
            rx="7"
            ry="15"
            transform="rotate(34 294 120)"
          />
          <ellipse
            cx="286"
            cy="102"
            rx="7"
            ry="15"
            transform="rotate(5 286 102)"
          />
          <circle cx="286" cy="118" r="4" fill="#f2c8dc" />
        </g>
      </svg>

      <svg
        className="sakura-branch sakura-branch-right"
        viewBox="0 0 320 300"
        fill="none"
      >
        <path
          d="M-18 286 C48 236 72 191 113 150 C151 113 198 92 274 13 M93 169 C76 125 67 88 72 36 M158 112 C151 78 165 51 194 28 M203 82 C239 83 264 99 293 125"
          stroke="#c99ab9"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g fill="#d99abb" opacity="0.8">
          <ellipse
            cx="67"
            cy="48"
            rx="7"
            ry="15"
            transform="rotate(-28 67 48)"
          />
          <ellipse
            cx="83"
            cy="47"
            rx="7"
            ry="15"
            transform="rotate(34 83 47)"
          />
          <ellipse cx="72" cy="29" rx="7" ry="15" transform="rotate(5 72 29)" />
          <circle cx="73" cy="44" r="4" fill="#f2c8dc" />
          <ellipse
            cx="190"
            cy="28"
            rx="7"
            ry="15"
            transform="rotate(-28 190 28)"
          />
          <ellipse
            cx="207"
            cy="29"
            rx="7"
            ry="15"
            transform="rotate(34 207 29)"
          />
          <ellipse
            cx="199"
            cy="11"
            rx="7"
            ry="15"
            transform="rotate(5 199 11)"
          />
          <circle cx="199" cy="27" r="4" fill="#f2c8dc" />
          <ellipse
            cx="277"
            cy="119"
            rx="7"
            ry="15"
            transform="rotate(-28 277 119)"
          />
          <ellipse
            cx="294"
            cy="120"
            rx="7"
            ry="15"
            transform="rotate(34 294 120)"
          />
          <ellipse
            cx="286"
            cy="102"
            rx="7"
            ry="15"
            transform="rotate(5 286 102)"
          />
          <circle cx="286" cy="118" r="4" fill="#f2c8dc" />
        </g>
      </svg>

      {SAKURA_PETALS.map((petal, index) => (
        <span
          key={index}
          className="sakura-petal"
          style={{
            "--petal-left": `${petal.left}%`,
            "--petal-size": `${petal.size}px`,
            "--petal-duration": `${petal.duration}s`,
            "--petal-delay": `${petal.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Current location detection states.
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [settings, setSettings] = useState(getSavedSettings);

  // Save preferences whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem(
        "aerotenki-weather-settings",
        JSON.stringify(settings),
      );
    } catch (err) {
      console.warn("Unable to save weather settings:", err);
    }
  }, [settings]);

  // Update an individual setting.
  const handleSettingsChange = (key, value) => {
    setSettings((previousSettings) => ({
      ...previousSettings,
      [key]: value,
    }));
  };

  // Detect the user's current location using browser geolocation.
  const handleUseCurrentLocation = (forceFresh = false) => {
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location detection.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        // Use the detected coordinates as the selected location.
        setSelectedLocation({
          id: "current-location",
          name: "Current location",
          latitude,
          longitude,
          timezone: "auto",
        });

        setLocationLoading(false);
      },

      (error) => {
        let message = "Unable to detect your location.";

        switch (error.code) {
          case 1:
            message =
              "Location permission denied. Please allow location access in your browser settings.";
            break;

          case 2:
            message =
              "Your location is currently unavailable. Please try again.";
            break;

          case 3:
            message = "Location detection timed out. Please try again.";
            break;

          default:
            message = "Something went wrong while detecting your location.";
        }

        setLocationError(message);
        setLocationLoading(false);
      },

      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: forceFresh ? 0 : 300000,
      },
    );
  };

  // Fetch weather whenever the selected location changes.
  useEffect(() => {
    if (!selectedLocation) return;

    const controller = new AbortController();

    const fetchWeather = async () => {
      setLoading(true);
      setError("");
      setWeather(null);

      try {
        const result = await getWeather({
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
          timezone: selectedLocation.timezone || "auto",
          temperatureUnit: settings.temperatureUnit,
          windSpeedUnit: settings.windSpeedUnit,
          precipitationUnit: settings.precipitationUnit,
          forecastDays: 7,
          signal: controller.signal,
        });

        setWeather(result);
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Unable to retrieve weather data.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchWeather();

    return () => controller.abort();
  }, [
    selectedLocation,
    settings.temperatureUnit,
    settings.windSpeedUnit,
    settings.precipitationUnit,
  ]);

  const locationName = selectedLocation
    ? [selectedLocation.name, selectedLocation.admin1, selectedLocation.country]
        .filter(Boolean)
        .join(", ")
    : "";

  const current = weather?.current;
  const currentUnits = weather?.units?.current;

  const weatherInfo = current ? getWeatherInfo(current.weather_code) : null;

  const metrics = current
    ? [
        {
          label: "Feels like",
          value: current.apparent_temperature,
          unit: currentUnits?.apparent_temperature,
          icon: "🌡️",
        },
        {
          label: "Humidity",
          value: current.relative_humidity_2m,
          unit: currentUnits?.relative_humidity_2m,
          icon: "💧",
        },
        {
          label: "Wind speed",
          value: current.wind_speed_10m,
          unit: currentUnits?.wind_speed_10m,
          icon: "💨",
        },
        {
          label: "Cloud cover",
          value: current.cloud_cover,
          unit: currentUnits?.cloud_cover,
          icon: "☁️",
        },
        {
          label: "Pressure",
          value: current.pressure_msl,
          unit: currentUnits?.pressure_msl,
          icon: "◉",
        },
        {
          label: "Precipitation",
          value: current.precipitation,
          unit: currentUnits?.precipitation,
          icon: "🌧️",
        },
      ]
    : [];

  return (
    <div
      id="top"
      className="relative isolate min-h-screen overflow-x-hidden text-sakura-text"
    >
      <SakuraDecorations />
      {/* Navigation */}
      <header className="relative z-10 border-b border-sakura-border bg-sakura-night/45 shadow-lg shadow-black/5 backdrop-blur-xl">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:py-5"
        >
          <a
            href="#top"
            aria-label="AeroTenki home"
            className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sakura-lavender"
          >
            <span
              aria-hidden="true"
              className="text-xl text-sakura-pink transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
            >
              ✿
            </span>
            <span className="sakura-heading text-xl font-semibold tracking-tight sm:text-2xl">
              Aero<span className="text-sakura-pink">Tenki</span>
            </span>
          </a>

          <div className="flex items-center gap-2 rounded-full border border-sakura-border bg-sakura-surface/45 px-3 py-2 sm:px-4">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-sakura-pink shadow-[0_0_10px_rgba(231,166,196,0.8)]"
            />
            <span className="text-[10px] font-medium tracking-wide text-sakura-muted sm:text-xs">
              Weather Around The World
            </span>
          </div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:py-16">
        {/* Hero section */}
        <section className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-sakura-lavender sm:text-sm">
            Your global weather companion
          </p>

          <h2 className="sakura-heading text-4xl font-semibold leading-tight sm:text-6xl">
            Discover Weather,
            <span className="mt-2 block bg-gradient-to-r from-sakura-mist via-sakura-pink to-sakura-lavender bg-clip-text text-transparent">
              Wherever You Are.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-sakura-muted sm:text-base">
            Get real-time weather conditions and forecasts for cities around the
            world.
          </p>

          <div className="mx-auto mt-9 max-w-2xl text-left">
            <LocationSearch onSelect={setSelectedLocation} />

            {/* Current location button */}
            <div className="mt-4 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  handleUseCurrentLocation(
                    selectedLocation?.id === "current-location",
                  )
                }
                disabled={locationLoading || loading}
                className="flex items-center gap-2 rounded-full border border-sakura-pink/35 bg-sakura-pink/10 px-5 py-3 text-sm font-medium text-sakura-mist shadow-lg shadow-sakura-pink/5 transition duration-300 hover:border-sakura-pink/60 hover:bg-sakura-pink/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>📍</span>

                {locationLoading
                  ? "Detecting your location..."
                  : loading && selectedLocation?.id === "current-location"
                    ? "Updating weather..."
                    : selectedLocation?.id === "current-location"
                      ? "Refresh My Location"
                      : "Use My Current Location"}
              </button>

              {locationError && (
                <p role="alert" className="text-center text-sm text-rose-300">
                  {locationError}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Weather settings */}
        <WeatherSettings
          settings={settings}
          onSettingsChange={handleSettingsChange}
        />

        {/* Favorite cities */}
        <FavoriteLocations
          selectedLocation={selectedLocation}
          onSelect={setSelectedLocation}
        />

        {/* Loading state */}
        {loading && (
          <div className="mt-12 rounded-3xl border border-sakura-border bg-sakura-surface/85 p-10 text-center shadow-xl shadow-black/10 backdrop-blur-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-sakura-border border-t-sakura-pink" />

            <p className="font-medium text-sakura-text">
              Fetching weather data...
            </p>

            <p className="mt-2 text-sm text-sakura-muted">
              Getting the latest conditions for {selectedLocation?.name}
            </p>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="mt-12 rounded-2xl border border-rose-300/25 bg-rose-300/10 p-6 text-center">
            <p className="font-semibold text-rose-200">
              Unable to load weather
            </p>

            <p className="mt-2 text-sm text-sakura-mist">{error}</p>
          </div>
        )}

        {/* Current weather dashboard */}
        {weather && current && (
          <section className="mt-14 sakura-fade-in">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.16em] text-sakura-muted">
                  Current weather
                </p>

                <h3 className="sakura-heading mt-1 text-2xl font-semibold text-sakura-text">
                  {locationName}
                </h3>
              </div>

              <span className="rounded-full border border-sakura-lavender/25 bg-sakura-lavender/10 px-4 py-2 text-xs font-medium text-sakura-mist">
                Live weather
              </span>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              {/* Main weather card */}
              <div className="overflow-hidden rounded-3xl border border-sakura-pink/20 bg-gradient-to-br from-sakura-panel-soft via-sakura-panel to-sakura-night p-7 shadow-2xl shadow-black/20 sm:p-9">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-sakura-mist">
                      {current.time?.replace("T", " ") || "Current conditions"}
                    </p>

                    <p className="mt-2 text-2xl font-semibold">
                      {weatherInfo.label}
                    </p>
                  </div>

                  <span className="text-5xl sm:text-6xl">
                    {weatherInfo.icon}
                  </span>
                </div>

                <div className="mt-8 flex items-center gap-4">
                  <h4 className="text-7xl font-bold tracking-tight sm:text-8xl">
                    {Math.round(current.temperature_2m ?? 0)}
                    <span className="text-4xl text-sakura-pink">
                      {currentUnits?.temperature_2m || "°"}
                    </span>
                  </h4>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <p className="text-sm text-sakura-mist">
                    Weather conditions in {selectedLocation.name}
                  </p>
                </div>
              </div>

              {/* Weather metrics */}
              <div className="grid grid-cols-2 gap-4">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-sakura-border bg-sakura-surface/85 p-5 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-sakura-pink/35 hover:bg-sakura-surface"
                  >
                    <div className="flex items-center gap-2 text-sm text-sakura-muted">
                      <span>{metric.icon}</span>
                      {metric.label}
                    </div>

                    <p className="mt-4 text-2xl font-semibold text-sakura-text">
                      {metric.value ?? "—"}
                      {metric.value != null && (
                        <span className="ml-1 text-sm font-normal text-sakura-muted">
                          {metric.unit}
                        </span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            {/* Hourly weather forecast */}
            <HourlyForecast weather={weather} getWeatherInfo={getWeatherInfo} />

            {/* 7-day weather forecast */}
            <DailyForecast weather={weather} getWeatherInfo={getWeatherInfo} />

            {/* Detailed weather information */}
            <WeatherDetails weather={weather} />

            {/* Smart weather insights */}
            <WeatherInsights weather={weather} settings={settings} />

            {/* Data source and cache information */}
            <p className="mt-5 text-right text-xs text-sakura-muted">
              Weather data provided by Open-Meteo
            </p>
          </section>
        )}

        {/* Initial empty state */}
        {!selectedLocation && (
          <div className="mt-16 text-center sakura-fade-in">
            <div className="text-6xl">🌸</div>

            <h3 className="sakura-heading mt-5 text-2xl font-semibold">
              Explore weather around the world
            </h3>

            <p className="mt-2 text-sm text-sakura-muted">
              Search for a city to discover its current weather.
            </p>
          </div>
        )}

        {/* Backend status */}
        <div className="mx-auto mt-16 max-w-md">
          <ApiStatus />
        </div>
      </main>

      <footer className="relative z-10 mt-8 border-t border-sakura-border bg-sakura-night/25 px-5 py-7 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <a
            href="#top"
            className="inline-flex items-center gap-2 text-sm font-medium text-sakura-mist transition hover:text-sakura-pink"
          >
            <span aria-hidden="true" className="text-sakura-pink">
              ✿
            </span>
            <span className="sakura-heading">AeroTenki</span>
          </a>

          <p className="text-xs text-sakura-muted/75">
            © {new Date().getFullYear()} AeroTenki. Weather around the world.
          </p>

          <p className="text-xs text-sakura-muted/75">
            Weather data provided by Open-Meteo
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
