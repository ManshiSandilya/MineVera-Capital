/**
 * Global error handler middleware for Express.
 * Catches unhandled errors and returns structured JSON responses.
 */
export function errorHandler(err, req, res, _next) {
  console.error("Unhandled error:", err);

  // Determine error type and status code
  let statusCode = 500;
  let message = "An unexpected error occurred";
  let type = "INTERNAL_ERROR";

  if (err.message?.includes("rate limit") || err.message?.includes("429")) {
    statusCode = 429;
    message = "API rate limit exceeded. Please try again in a few moments.";
    type = "RATE_LIMIT";
  } else if (err.message?.includes("API key") || err.message?.includes("authentication") || err.message?.includes("401")) {
    statusCode = 401;
    message = "API authentication failed. Please check your API keys.";
    type = "AUTH_ERROR";
  } else if (err.message?.includes("timeout") || err.message?.includes("ETIMEDOUT")) {
    statusCode = 504;
    message = "Request timed out. Please try again.";
    type = "TIMEOUT";
  } else if (err.message?.includes("ECONNREFUSED") || err.message?.includes("network")) {
    statusCode = 503;
    message = "External service unavailable. Please try again later.";
    type = "SERVICE_UNAVAILABLE";
  }

  res.status(statusCode).json({
    error: type,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}
