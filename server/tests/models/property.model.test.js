
import { describe, expect, it } from "vitest";
import mongoose from "mongoose";
import Property from "../../src/models/Property.js";

describe("Property Model", () => {
  const validProperty = {
    owner: new mongoose.Types.ObjectId(),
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
    area: 1200,
  };

  it("should create a valid property", async () => {
    const property = new Property(validProperty);

    await expect(property.validate()).resolves.toBeUndefined();
  });

  it("should set default property status to draft", () => {
    const property = new Property(validProperty);

    expect(property.status).toBe("draft");
  });

  it("should set default area unit to sqft", () => {
    const property = new Property(validProperty);

    expect(property.areaUnit).toBe("sqft");
  });

  it("should set empty amenities and images by default", () => {
    const property = new Property(validProperty);

    expect(property.amenities).toEqual([]);
    expect(property.images).toEqual([]);
  });

  it("should reject an invalid property type", async () => {
    const property = new Property({
      ...validProperty,
      propertyType: "castle",
    });

    await expect(property.validate()).rejects.toThrow();
  });

  it("should reject an invalid listing type", async () => {
    const property = new Property({
      ...validProperty,
      listingType: "exchange",
    });

    await expect(property.validate()).rejects.toThrow();
  });

  it("should reject a negative price", async () => {
    const property = new Property({
      ...validProperty,
      price: -500,
    });

    await expect(property.validate()).rejects.toThrow();
  });

  it("should reject an invalid property status", async () => {
    const property = new Property({
      ...validProperty,
      status: "published",
    });

    await expect(property.validate()).rejects.toThrow();
  });

  it("should reject a property without an owner", async () => {
    const property = new Property({
      ...validProperty,
      owner: undefined,
    });

    await expect(property.validate()).rejects.toThrow();
  });
});
