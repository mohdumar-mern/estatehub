
import { Router } from "express";

import authenticate from "./middleware/authenticate.js";
import authorize from "./middleware/authorize.js";

const router = Router();

router.get("/me", authenticate, (req, res) => {
    console.log("HI")
  res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    data: {
      user: req.user,
    },
  });
});

router.get(
  "/owner-only",
  authenticate,
  authorize("owner"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Owner access granted",
    });
  }
);

router.get(
  "/admin-only",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
    });
  }
);

export default router;
