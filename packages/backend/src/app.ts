import express, { Express, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import tokenRoutes from "./routes/token.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

export interface CreateAppOptions {
  /** Comma-separated list of allowed origins. */
  frontendUrl?: string;
}

/**
 * Builds the Express application. Exported as a factory (without calling
 * `listen`) so tests can drive it in-process via supertest.
 */
export function createApp({
  frontendUrl = "http://localhost:3000",
}: CreateAppOptions = {}): Express {
  const app = express();

  app.use(
    cors({
      credentials: true,
      origin: frontendUrl.split(","),
      optionsSuccessStatus: 200,
    })
  );
  app.use(express.json());
  app.use(cookieParser());
  if (process.env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/health", (_req: Request, res: Response) =>
    res.status(200).json({ status: "OK" })
  );
  app.use("/", tokenRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
