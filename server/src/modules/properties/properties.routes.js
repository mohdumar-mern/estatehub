
import { Router } from "express";

import authenticate from "../auth/middleware/authenticate.js";
import authorize from "../auth/middleware/authorize.js";
import validateRequest from "../auth/middleware/validateRequest.js";

import validateQuery from "../../middleware/validateQuery.js";

import propertiesController from "./properties.controller.js";

import {
  createPropertySchema,
  updatePropertySchema,
} from "./properties.validation.js";

import { discoveryQuerySchema } from "./discovery.validation.js";

const router = Router();

// Public: Browse approved properties
router.get(
  "/",
  validateQuery(discoveryQuerySchema),
  propertiesController.discoverProperties
);

// Protected: Owner's properties
router.get(
  "/mine",
  authenticate,
  authorize("owner"),
  propertiesController.getMyProperties
);

// Protected: Create property
router.post(
  "/",
  authenticate,
  authorize("owner"),
  validateRequest(createPropertySchema),
  propertiesController.createProperty
);

// Protected: Get property details
router.get(
  "/:propertyId",
  authenticate,
  propertiesController.getPropertyById
);

// Protected: Update property
router.patch(
  "/:propertyId",
  authenticate,
  authorize("owner"),
  validateRequest(updatePropertySchema),
  propertiesController.updateProperty
);

// Protected: Archive property
router.delete(
  "/:propertyId",
  authenticate,
  authorize("owner"),
  propertiesController.archiveProperty
);

export default router;
