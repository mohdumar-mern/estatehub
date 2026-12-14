import { sendError } from "../utils/response.js";

export const notFoundHandler = (req, res) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.originalUrl}`,
    });
  };


  export const errorHandler = (err, req, res, next) => {
    // If response has already started, delegate to Express.
    if (res.headersSent) {
      return next(err);
    }
  
    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal server error";
    let errors = err.errors || null;
  
    // Handle malformed JSON from express.json().
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      statusCode = 400;
      message = "Invalid JSON request body";
      errors = null;
    }
  
    // Do not expose internal server errors to clients.
    if (statusCode >= 500) {
      console.error(err);
  
      statusCode = 500;
      message = "Internal server error";
      errors = null;
    }
  
    return sendError(res, {
      statusCode,
      message,
      errors,
    });
  };
  