import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EstateHub API is running",
    data: {
      status: "healthy",
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;