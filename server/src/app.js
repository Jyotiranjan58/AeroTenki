import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import apiRouter from "./routes/index.js";

const app = express();

app.use(helmet());

// Allow requests from our React frontend.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "10kb" }));

// Limit excessive API requests.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

// Simple welcome route.
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to AeroTenki API!",
  });
});

// API version 1 routes.
app.use("/api/v1", apiRouter);

// Handle unknown routes.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Central error handler.
app.use((err, req, res, next) => {
  console.error("API Error:", err);

  const statusCode = err.status || 500;

  let message = "Internal server error";

  if (statusCode === 502) {
    message = "Location service is temporarily unavailable.";
  } else if (statusCode === 504) {
    message = "Location service request timed out.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

export default app;
