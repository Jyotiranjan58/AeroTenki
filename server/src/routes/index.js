import { Router } from "express";
import { getHealth } from "../controllers/health.controller.js";
import locationRouter from "./location.routes.js";

const router = Router();

router.get("/health", getHealth);

router.use("/locations", locationRouter);

export default router;
