import axios from "axios";

const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";

export const searchLocations = async (name, count = 5) => {
  try {
    const response = await axios.get(GEOCODING_API_URL, {
      params: {
        name,
        count,
        language: "en",
        format: "json",
      },
      timeout: 10000,
    });

    const results = response.data.results ?? [];

    // Return only the fields our application needs.
    return results.map((location) => ({
      id: location.id,
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      elevation: location.elevation ?? null,
      timezone: location.timezone ?? null,
      country: location.country ?? null,
      countryCode: location.country_code ?? null,
      admin1: location.admin1 ?? null,
      admin2: location.admin2 ?? null,
      population: location.population ?? null,
    }));
  } catch (error) {
    console.error("Geocoding service error:", error.message);

    const serviceError = new Error(
      "Unable to retrieve location data from Open-Meteo.",
    );

    serviceError.status = error.code === "ECONNABORTED" ? 504 : 502;

    throw serviceError;
  }
};
