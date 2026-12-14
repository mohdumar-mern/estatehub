import { describe, it, expect } from "vitest";

import { discoveryQuerySchema } from "../../src/modules/properties/discovery.validation.js";

describe("Discovery Query Validation", () => {
  it("should apply default pagination and sorting", () => {
    const result = discoveryQuerySchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data.page).toBe(1);
    expect(result.data.limit).toBe(10);
    expect(result.data.sort).toBe("newest");
  });

  it("should accept valid search filters", () => {
    const result = discoveryQuerySchema.safeParse({
      city: "Delhi",
      listingType: "sale",
      minPrice: "2000000",
      maxPrice: "8000000",
      page: "2",
      limit: "20",
    });

    expect(result.success).toBe(true);
    expect(result.data.minPrice).toBe(2000000);
    expect(result.data.page).toBe(2);
  });

  it("should reject invalid property type", () => {
    const result = discoveryQuerySchema.safeParse({
      propertyType: "invalid",
    });

    expect(result.success).toBe(false);
  });

  it("should reject minimum price greater than maximum price", () => {
    const result = discoveryQuerySchema.safeParse({
      minPrice: "8000000",
      maxPrice: "2000000",
    });

    expect(result.success).toBe(false);
  });

  it("should reject limit greater than 50", () => {
    const result = discoveryQuerySchema.safeParse({
      limit: "100",
    });

    expect(result.success).toBe(false);
  });
});