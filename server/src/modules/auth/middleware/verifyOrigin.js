import { env } from "../../../config/env.js";

const verifyOrigin = (req, res, next) => {
  const origin = req.get("origin");

  if (origin && origin !== env.clientUrl) {
    return res.status(403).json({
      success: false,
      message: "Invalid request origin",
    });
  }

  next();
};

export default verifyOrigin;