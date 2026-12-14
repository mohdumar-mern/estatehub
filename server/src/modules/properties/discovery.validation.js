
import { z } from "zod";

export const discoveryQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  city: z.string().trim().min(2).max(100).optional(),

  propertyType: z
    .enum(["apartment", "house", "villa", "plot", "commercial"])
    .optional(),

  listingType: z.enum(["sale", "rent"]).optional(),

  minPrice: z.coerce.number().min(0).optional(),

  maxPrice: z.coerce.number().min(0).optional(),

  bedrooms: z.coerce.number().int().min(0).optional(),

  bathrooms: z.coerce.number().int().min(0).optional(),

  sort: z
    .enum(["newest", "oldest", "price_asc", "price_desc"])
    .default("newest"),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),
}).strict().refine(
  (data) =>
    data.minPrice === undefined ||
    data.maxPrice === undefined ||
    data.minPrice <= data.maxPrice,
  {
    message: "Minimum price cannot exceed maximum price",
    path: ["minPrice"],
  }
);
