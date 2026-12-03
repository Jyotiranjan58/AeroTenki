import { prisma } from "../config/database.js";
import { getWeatherForecast as fetchWeatherForecast } from "./weather.service.js";

// Cache expiration periods.
const CURRENT_TTL_MS = 10 * 60 * 1000;
const FORECAST_TTL_MS = 60 * 60 * 1000;

// Create a unique key for each location and set of preferences.
const createCacheKey = (kind, params) => {
  const {
    latitude,
    longitude,
    timezone,
    temperatureUnit,
    windSpeedUnit,
    precipitationUnit,
    forecastDays,
  } = params;

  const commonKey = [
    Number(latitude).toFixed(4),
    Number(longitude).toFixed(4),
    timezone,
    temperatureUnit,
    windSpeedUnit,
    precipitationUnit,
  ].join(":");

  if (kind === "current") {
    return `weather:current:${commonKey}`;
  }

  return `weather:forecast:${commonKey}:${forecastDays}`;
};

// Find a cache entry and return its payload only if it is fresh.
const getValidCache = async (cacheKey) => {
  const cachedEntry = await prisma.weatherCache.findUnique({
    where: { cacheKey },
  });

  if (!cachedEntry) return null;
  if (cachedEntry.expiresAt.getTime() <= Date.now()) return null;

  return cachedEntry.payload;
};

// Insert a new cache entry or update an existing one.
const saveCache = async ({
  cacheKey,
  latitude,
  longitude,
  kind,
  units,
  payload,
  ttl,
}) => {
  const now = new Date();

  const cacheData = {
    latitude,
    longitude,
    kind,
    units,
    payload,
    fetchedAt: now,
    expiresAt: new Date(now.getTime() + ttl),
  };

  await prisma.weatherCache.upsert({
    where: { cacheKey },

    update: cacheData,

    create: {
      cacheKey,
      ...cacheData,
    },
  });
};

// Main function used by the weather controller.
export const getWeatherWithCache = async (params) => {
  const { latitude, longitude, forecastDays } = params;

  const currentCacheKey = createCacheKey("current", params);
  const forecastCacheKey = createCacheKey("forecast", params);

  const unitsKey = [
    params.temperatureUnit,
    params.windSpeedUnit,
    params.precipitationUnit,
  ].join("|");

  let cachedCurrent = null;
  let cachedForecast = null;
  let cacheAvailable = true;

  // Check both cache entries.
  try {
    [cachedCurrent, cachedForecast] = await Promise.all([
      getValidCache(currentCacheKey),
      getValidCache(forecastCacheKey),
    ]);
  } catch (error) {
    cacheAvailable = false;
    console.warn("Weather cache read failed:", error.message);
  }

  let freshWeather = null;

  // Fetch from Open-Meteo only when at least one cache is missing.
  if (!cachedCurrent || !cachedForecast) {
    freshWeather = await fetchWeatherForecast(params);

    // Save only the missing cache entries.
    if (cacheAvailable) {
      const saveOperations = [];

      if (!cachedCurrent) {
        const currentPayload = {
          location: freshWeather.location,
          current: freshWeather.current,
          units: {
            current: freshWeather.units.current,
          },
        };

        saveOperations.push(
          saveCache({
            cacheKey: currentCacheKey,
            latitude,
            longitude,
            kind: "current",
            units: unitsKey,
            payload: currentPayload,
            ttl: CURRENT_TTL_MS,
          }),
        );
      }

      if (!cachedForecast) {
        const forecastPayload = {
          location: freshWeather.location,
          hourly: freshWeather.hourly,
          daily: freshWeather.daily,
          units: {
            hourly: freshWeather.units.hourly,
            daily: freshWeather.units.daily,
          },
        };

        saveOperations.push(
          saveCache({
            cacheKey: forecastCacheKey,
            latitude,
            longitude,
            kind: "forecast",
            units: unitsKey,
            payload: forecastPayload,
            ttl: FORECAST_TTL_MS,
          }),
        );
      }

      // Caching is optional: don't fail the weather request
      // if saving to PostgreSQL fails.
      try {
        await Promise.all(saveOperations);
      } catch (error) {
        console.warn("Weather cache write failed:", error.message);
      }
    }
  }

  // Use saved data whenever it exists, otherwise use fresh data.
  const currentData = cachedCurrent ?? {
    location: freshWeather.location,
    current: freshWeather.current,
    units: {
      current: freshWeather.units.current,
    },
  };

  const forecastData = cachedForecast ?? {
    location: freshWeather.location,
    hourly: freshWeather.hourly,
    daily: freshWeather.daily,
    units: {
      hourly: freshWeather.units.hourly,
      daily: freshWeather.units.daily,
    },
  };

  return {
    location: currentData.location ?? forecastData.location,
    current: currentData.current,
    hourly: forecastData.hourly,
    daily: forecastData.daily,

    units: {
      current: currentData.units.current,
      hourly: forecastData.units.hourly,
      daily: forecastData.units.daily,
    },

    // These values help us verify cache behaviour.
    cache: {
      current: !cacheAvailable ? "BYPASS" : cachedCurrent ? "HIT" : "MISS",

      forecast: !cacheAvailable ? "BYPASS" : cachedForecast ? "HIT" : "MISS",
    },
  };
};
