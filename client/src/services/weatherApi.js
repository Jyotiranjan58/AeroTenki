const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

// Reusable function for GET requests.
const apiGet = async (endpoint, params = {}, signal) => {
  if (!API_BASE_URL) {
    throw new Error("API base URL is not configured.");
  }

  const queryParams = new URLSearchParams(params);

  const url = `${API_BASE_URL}${endpoint}?${queryParams.toString()}`;

  let response;

  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to connect to AeroTenki server. Please check your connection.",
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }

  return result.data;
};

// Search for locations.
export const searchLocations = async (query, { count = 5, signal } = {}) => {
  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 2) {
    return [];
  }

  const data = await apiGet(
    "/locations/search",
    {
      q: trimmedQuery,
      count: String(count),
    },
    signal,
  );

  return data.locations ?? [];
};

// Get current weather and forecast.
export const getWeather = async ({
  latitude,
  longitude,
  timezone = "auto",
  temperatureUnit = "celsius",
  windSpeedUnit = "kmh",
  precipitationUnit = "mm",
  forecastDays = 7,
  signal,
}) => {
  const data = await apiGet(
    "/weather",
    {
      latitude: String(latitude),
      longitude: String(longitude),
      timezone,
      temperatureUnit,
      windSpeedUnit,
      precipitationUnit,
      forecastDays: String(forecastDays),
    },
    signal,
  );

  return data;
};
