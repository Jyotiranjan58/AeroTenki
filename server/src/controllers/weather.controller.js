import { z } from "zod";
import { getWeatherWithCache } from "../services/weather-cache.service.js";
const coordinateSchema = z
  .string()
  .trim()
  .min(1)
  .transform(Number)
  .pipe(z.number().finite());

const weatherQuerySchema = z.object({
  latitude: coordinateSchema.pipe(z.number().min(-90).max(90)),

  longitude: coordinateSchema.pipe(z.number().min(-180).max(180)),

  timezone: z.string().trim().min(1).max(64).default("auto"),

  temperatureUnit: z.enum(["celsius", "fahrenheit"]).default("celsius"),

  windSpeedUnit: z.enum(["kmh", "ms", "mph", "kn"]).default("kmh"),

  precipitationUnit: z.enum(["mm", "inch"]).default("mm"),

  forecastDays: z.coerce.number().int().min(1).max(16).default(7),
});

export const getWeatherController = async (req, res, next) => {
  const validation = weatherQuerySchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid weather request parameters.",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const weather = await getWeatherWithCache(validation.data);

    return res.status(200).json({
      success: true,
      message: "Weather data retrieved successfully.",
      data: weather,
    });
  } catch (error) {
    next(error);
  }
};
