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
  2: { label: "Partly cloudy", icon: "⛅" },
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
  75: { label: "Heavy snowfall", icon: "❄️" },
  77: { label: "Snow grains", icon: "❄️" },
  80: { label: "Slight rain showers", icon: "🌦️" },
  81: { label: "Moderate rain showers", icon: "🌧️" },
  82: { label: "Violent rain showers", icon: "⛈️" },
  85: { label: "Slight snow showers", icon: "🌨️" },
  86: { label: "Heavy snow showers", icon: "❄️" },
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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Navigation */}
      <header className="border-b border-white/10">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <h1 className="text-2xl font-bold tracking-tight">
            Aero<span className="text-sky-400">Tenki</span>
          </h1>

          <span className="hidden text-sm text-slate-400 sm:block">
            Weather Around The World
          </span>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12">
        {/* Hero section */}
        <section className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-sky-400">
            Your global weather companion
          </p>

          <h2 className="text-4xl font-bold leading-tight sm:text-6xl">
            Discover Weather,
            <span className="mt-2 block text-sky-400">Wherever You Are.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-slate-400">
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
                className="flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-5 py-3 text-sm font-medium text-sky-300 transition hover:bg-sky-400/20 disabled:cursor-not-allowed disabled:opacity-50"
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
                <p role="alert" className="text-center text-sm text-red-400">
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
          <div className="mt-12 rounded-3xl border border-slate-800 bg-slate-900 p-10 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-sky-400" />

            <p className="font-medium text-white">Fetching weather data...</p>

            <p className="mt-2 text-sm text-slate-400">
              Getting the latest conditions for {selectedLocation?.name}
            </p>
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="mt-12 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
            <p className="font-semibold text-red-400">Unable to load weather</p>

            <p className="mt-2 text-sm text-slate-300">{error}</p>
          </div>
        )}

        {/* Current weather dashboard */}
        {weather && current && (
          <section className="mt-14">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-400">Current weather</p>

                <h3 className="mt-1 text-xl font-semibold text-white">
                  {locationName}
                </h3>
              </div>

              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-400">
                Live weather
              </span>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              {/* Main weather card */}
              <div className="overflow-hidden rounded-3xl border border-sky-400/20 bg-gradient-to-br from-sky-900 via-slate-900 to-slate-900 p-7 sm:p-9">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-sky-200">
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
                    <span className="text-4xl text-sky-200">
                      {currentUnits?.temperature_2m || "°"}
                    </span>
                  </h4>
                </div>

                <div className="mt-8 border-t border-white/10 pt-5">
                  <p className="text-sm text-slate-300">
                    Weather conditions in {selectedLocation.name}
                  </p>
                </div>
              </div>

              {/* Weather metrics */}
              <div className="grid grid-cols-2 gap-4">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-sky-400/40"
                  >
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <span>{metric.icon}</span>
                      {metric.label}
                    </div>

                    <p className="mt-4 text-2xl font-semibold text-white">
                      {metric.value ?? "—"}
                      {metric.value != null && (
                        <span className="ml-1 text-sm font-normal text-slate-400">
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
            <p className="mt-5 text-right text-xs text-slate-500">
              Weather data provided by Open-Meteo
            </p>
          </section>
        )}

        {/* Initial empty state */}
        {!selectedLocation && (
          <div className="mt-16 text-center">
            <div className="text-6xl">🌍</div>

            <h3 className="mt-5 text-xl font-semibold">
              Explore weather around the world
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Search for a city to discover its current weather.
            </p>
          </div>
        )}

        {/* Backend status */}
        <div className="mx-auto mt-16 max-w-md">
          <ApiStatus />
        </div>
      </main>

      <footer className="border-t border-white/10 px-5 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} AeroTenki. Weather around the world.
      </footer>
    </div>
  );
}

export default App;
