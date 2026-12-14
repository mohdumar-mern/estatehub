
import { z } from "zod";

const propertyAddressSchema = z
  .object({
    street: z.string().trim().max(150).optional().default(""),
    locality: z.string().trim().min(2).max(100),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(4).max(12),
    country: z.string().trim().min(2).max(100).default("India"),
  })
  .strict();

const propertyFieldsSchema = z
  .object({
    title: z.string().trim().min(5).max(150),

    description: z.string().trim().min(20).max(5000),

    propertyType: z.enum([
      "apartment",
      "house",
      "villa",
      "plot",
      "commercial",
    ]),

    listingType: z.enum(["sale", "rent"]),

    price: z.number().positive(),

    address: propertyAddressSchema,

    bedrooms: z.number().int().min(0).max(100).optional(),

    bathrooms: z.number().int().min(0).max(100).optional(),

    area: z.number().positive(),

    areaUnit: z.enum(["sqft", "sqm", "sqyd"]).optional(),

    amenities: z
      .array(z.string().trim().min(2).max(50))
      .max(30)
      .optional(),
  })
  .strict();

export const createPropertySchema = propertyFieldsSchema;

export const updatePropertySchema = propertyFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one property field is required",
  });

export const rejectPropertySchema = z
  .object({
    rejectionReason: z.string().trim().min(5).max(500),
  })
  .strict();
