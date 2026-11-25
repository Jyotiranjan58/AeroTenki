import { Router } from "express";
import { searchLocationsController } from "../controllers/location.controller.js";

const router = Router();

router.get("/search", searchLocationsController);

export default router;
