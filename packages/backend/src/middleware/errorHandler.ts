import { Request, Response, NextFunction } from "express";

interface HttpError extends Error {
  statusCode?: number;
}

/**
 * Centralized Express error handler. Maps validation errors to 400 and
 * everything else to 500, returning a clean JSON body. Never leaks stack
 * traces or secrets to the client; full details go to the server log.
 */
export function errorHandler(
  err: HttpError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express requires 4 args.
  _next: NextFunction
): void {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    error: statusCode >= 500 ? "Internal server error" : err.message,
  });
}

/** 404 handler for unmatched routes. */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found" });
}
