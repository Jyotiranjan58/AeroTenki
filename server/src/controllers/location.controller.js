import { z } from "zod";
import { searchLocations } from "../services/geocoding.service.js";

const locationSearchSchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(80, "Search must not exceed 80 characters."),

  count: z.coerce.number().int().min(1).max(10).default(5),
});

export const searchLocationsController = async (req, res, next) => {
  // Validate query parameters.
  const validation = locationSearchSchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid search parameters.",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  try {
    const { q, count } = validation.data;

    const locations = await searchLocations(q, count);

    return res.status(200).json({
      success: true,
      message:
        locations.length > 0
          ? "Locations retrieved successfully."
          : "No matching locations found.",
      data: {
        count: locations.length,
        locations,
      },
    });
  } catch (error) {
    next(error);
  }
};
