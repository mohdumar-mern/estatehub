
import { describe, expect, it } from "vitest";

import {
  createPropertySchema,
  updatePropertySchema,
  rejectPropertySchema,
} from "../../src/modules/properties/properties.validation.js";

const validProperty = {
  title: "Beautiful 3 BHK Apartment",
  description:
    "A spacious apartment with modern facilities and excellent connectivity.",
  propertyType: "apartment",
  listingType: "sale",
  price: 7500000,
  address: {
    locality: "Zakir Nagar",
    city: "New Delhi",
    state: "Delhi",
    postalCode: "110025",
  },
  bedrooms: 3,
  bathrooms: 2,
  area: 1200,
  areaUnit: "sqft",
  amenities: ["Parking", "Lift"],
};

describe("Property Validation", () => {
  describe("Create Property", () => {
    it("should accept valid property data", () => {
      expect(createPropertySchema.safeParse(validProperty).success).toBe(true);
    });

    it("should reject an invalid property type", () => {
      const result = createPropertySchema.safeParse({
        ...validProperty,
        propertyType: "castle",
      });

      expect(result.success).toBe(false);
    });

    it("should reject a negative price", () => {
      const result = createPropertySchema.safeParse({
        ...validProperty,
        price: -100,
      });

      expect(result.success).toBe(false);
    });

    it("should reject missing required address fields", () => {
      const result = createPropertySchema.safeParse({
        ...validProperty,
        address: {
          locality: "Zakir Nagar",
        },
      });

      expect(result.success).toBe(false);
    });

    it("should reject owner-controlled status fields", () => {
      const result = createPropertySchema.safeParse({
        ...validProperty,
        status: "approved",
      });

      expect(result.success).toBe(false);
    });

    it("should reject unknown fields", () => {
      const result = createPropertySchema.safeParse({
        ...validProperty,
        reviewedBy: "507f1f77bcf86cd799439011",
      });

      expect(result.success).toBe(false);
    });
  });

  describe("Update Property", () => {
    it("should accept a partial update", () => {
      const result = updatePropertySchema.safeParse({
        title: "Updated Property Title",
      });

      expect(result.success).toBe(true);
    });

    it("should reject an empty update", () => {
      const result = updatePropertySchema.safeParse({});

      expect(result.success).toBe(false);
    });

    it("should reject status changes by an owner", () => {
      const result = updatePropertySchema.safeParse({
        status: "approved",
      });

      expect(result.success).toBe(false);
    });
  });

  describe("Reject Property", () => {
    it("should accept a valid rejection reason", () => {
      const result = rejectPropertySchema.safeParse({
        rejectionReason: "Property information is incomplete.",
      });

      expect(result.success).toBe(true);
    });

    it("should reject a short rejection reason", () => {
      const result = rejectPropertySchema.safeParse({
        rejectionReason: "Bad",
      });

      expect(result.success).toBe(false);
    });
  });
});
