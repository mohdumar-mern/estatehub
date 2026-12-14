import { sendError } from "../utils/response.js";

export const notFoundHandler = (req, res) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.originalUrl}`,
    });
  };


export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  return sendError(res, {
    statusCode,
    message:
      statusCode >= 500
        ? "Internal server error"
        : err.message,
    errors: statusCode < 500 ? err.errors : null,
  });
};