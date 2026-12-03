import { Router } from "express";
import { getHealth } from "../controllers/health.controller.js";
import locationRouter from "./location.routes.js";
import weatherRouter from "./weather.routes.js";

const router = Router();

// Health check
router.get("/health", getHealth);

// Location search
router.use("/locations", locationRouter);

// Weather forecast
router.use("/weather", weatherRouter);

export default router;
