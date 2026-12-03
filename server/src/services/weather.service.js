import axios from "axios";

const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

const CURRENT_VARIABLES = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "rain",
  "showers",
  "snowfall",
  "weather_code",
  "cloud_cover",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
];

const HOURLY_VARIABLES = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "precipitation_probability",
  "precipitation",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
  "uv_index",
  "is_day",
];

const DAILY_VARIABLES = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "apparent_temperature_max",
  "apparent_temperature_min",
  "sunrise",
  "sunset",
  "uv_index_max",
  "precipitation_sum",
  "precipitation_probability_max",
  "wind_speed_10m_max",
  "wind_gusts_10m_max",
  "wind_direction_10m_dominant",
];

// Convert Open-Meteo's parallel arrays into individual records.
const formatTimeSeries = (timeValues, weatherData, variables) => {
  if (!Array.isArray(timeValues)) return [];

  return timeValues.map((time, index) => {
    const record = { time };

    for (const variable of variables) {
      record[variable] = weatherData[variable]?.[index] ?? null;
    }

    return record;
  });
};

export const getWeatherForecast = async ({
  latitude,
  longitude,
  timezone = "auto",
  temperatureUnit = "celsius",
  windSpeedUnit = "kmh",
  precipitationUnit = "mm",
  forecastDays = 7,
}) => {
  try {
    const response = await axios.get(WEATHER_API_URL, {
      params: {
        latitude,
        longitude,
        current: CURRENT_VARIABLES.join(","),
        hourly: HOURLY_VARIABLES.join(","),
        daily: DAILY_VARIABLES.join(","),
        timezone,
        temperature_unit: temperatureUnit,
        wind_speed_unit: windSpeedUnit,
        precipitation_unit: precipitationUnit,
        forecast_days: forecastDays,
      },
      timeout: 15000,
    });

    const weather = response.data;

    return {
      location: {
        latitude: weather.latitude,
        longitude: weather.longitude,
        elevation: weather.elevation,
        timezone: weather.timezone,
        timezoneAbbreviation: weather.timezone_abbreviation,
        utcOffsetSeconds: weather.utc_offset_seconds,
      },

      current: {
        time: weather.current.time,
        interval: weather.current.interval,
        ...weather.current,
      },

      hourly: formatTimeSeries(
        weather.hourly?.time,
        weather.hourly ?? {},
        HOURLY_VARIABLES,
      ),

      daily: formatTimeSeries(
        weather.daily?.time,
        weather.daily ?? {},
        DAILY_VARIABLES,
      ),

      units: {
        current: weather.current_units,
        hourly: weather.hourly_units,
        daily: weather.daily_units,
      },
    };
  } catch (error) {
    console.error("Weather service error:", error.message);

    const serviceError = new Error(
      "Unable to retrieve weather data from Open-Meteo.",
    );

    serviceError.status =
      error.code === "ECONNABORTED" || error.code === "ETIMEDOUT" ? 504 : 502;

    throw serviceError;
  }
};
