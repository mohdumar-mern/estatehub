import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";

import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer;
let app;
let User;
let Property;
let RefreshToken;

const ownerCredentials = {
  name: "EstateHub Owner",
  email: "owner@example.com",
  password: "TestPassword123!",
  role: "owner",
};

const buyerCredentials = {
  name: "EstateHub Buyer",
  email: "buyer@example.com",
  password: "TestPassword123!",
  role: "buyer",
};

const validProperty = {
  title: "Beautiful Family Apartment",
  description: "A spacious and beautiful apartment suitable for a family.",
  propertyType: "apartment",
  listingType: "sale",
  price: 7500000,
  address: {
    street: "Main Road",
    locality: "Zakir Nagar",
    city: "New Delhi",
    state: "Delhi",
    postalCode: "110025",
    country: "India",
  },
  bedrooms: 3,
  bathrooms: 2,
  area: 1200,
  areaUnit: "sqft",
  amenities: ["Parking", "Security"],
};

describe("Property API Integration Tests", () => {
  let ownerToken;
  let buyerToken;

  const loginUser = async (credentials) => {
    const response = await request(app).post("/api/v1/auth/login").send({
      email: credentials.email,
      password: credentials.password,
    });

    expect(response.status).toBe(200);

    return response.body.data.accessToken;
  };

  const createProperty = async (token, propertyData = validProperty) => {
    return request(app)
      .post("/api/v1/properties")
      .set("Authorization", `Bearer ${token}`)
      .send(propertyData);
  };

  const createApprovedProperty = async (overrides = {}) => {
    const owner = await User.findOne({
      email: ownerCredentials.email,
    });

    return Property.create({
      ...validProperty,
      ...overrides,
      address: {
        ...validProperty.address,
        ...(overrides.address || {}),
      },
      owner: owner._id,
      status: overrides.status || "approved",
    });
  };

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();

    process.env.MONGODB_URI = mongoServer.getUri();
    process.env.PORT = "5001";
    process.env.CLIENT_URL = "http://localhost:5173";
    process.env.JWT_ACCESS_SECRET =
      "test_access_secret_that_is_long_and_random_123456";
    process.env.JWT_ACCESS_EXPIRES_IN = "15m";

    const appModule = await import("../../src/app.js");
    app = appModule.default;

    const userModule = await import("../../src/models/User.js");
    User = userModule.default;

    const propertyModule = await import("../../src/models/Property.js");
    Property = propertyModule.default;

    const refreshModule = await import("../../src/models/RefreshToken.js");
    RefreshToken = refreshModule.default;

    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Property.deleteMany({});
    await User.deleteMany({});
    await RefreshToken.deleteMany({});

    await User.create(ownerCredentials);
    await User.create(buyerCredentials);

    ownerToken = await loginUser(ownerCredentials);
    buyerToken = await loginUser(buyerCredentials);
  });

  afterAll(async () => {
    await mongoose.disconnect();

    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("should allow an owner to create a property", async () => {
    const response = await createProperty(ownerToken);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.property.title).toBe(validProperty.title);
    expect(response.body.data.property.status).toBe("draft");

    const property = await Property.findOne({
      title: validProperty.title,
    });

    expect(property).not.toBeNull();
  });

  it("should reject property creation by a buyer", async () => {
    const response = await createProperty(buyerToken);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it("should reject property creation with invalid data", async () => {
    const response = await createProperty(ownerToken, {
      ...validProperty,
      price: -100,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should allow an owner to view their own properties", async () => {
    await createProperty(ownerToken);

    const response = await request(app)
      .get("/api/v1/properties/mine")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.properties).toHaveLength(1);
  });

  it("should allow an owner to update their property", async () => {
    const createResponse = await createProperty(ownerToken);

    const propertyId = createResponse.body.data.property._id;

    const response = await request(app)
      .patch(`/api/v1/properties/${propertyId}`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        title: "Updated Family Apartment",
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.property.title).toBe("Updated Family Apartment");
    expect(response.body.data.property.status).toBe("pending");
  });

  it("should prevent another owner from updating the property", async () => {
    const secondOwner = await User.create({
      name: "Second Owner",
      email: "secondowner@example.com",
      password: "TestPassword123!",
      role: "owner",
    });

    const secondOwnerToken = await loginUser({
      email: secondOwner.email,
      password: "TestPassword123!",
    });

    const createResponse = await createProperty(ownerToken);
    const propertyId = createResponse.body.data.property._id;

    const response = await request(app)
      .patch(`/api/v1/properties/${propertyId}`)
      .set("Authorization", `Bearer ${secondOwnerToken}`)
      .send({
        title: "Unauthorized Update",
      });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  it("should allow an owner to archive their property", async () => {
    const createResponse = await createProperty(ownerToken);
    const propertyId = createResponse.body.data.property._id;

    const response = await request(app)
      .delete(`/api/v1/properties/${propertyId}`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.property.status).toBe("archived");
  });

  it("should not expose a draft property to another user", async () => {
    const createResponse = await createProperty(ownerToken);
    const propertyId = createResponse.body.data.property._id;

    const response = await request(app)
      .get(`/api/v1/properties/${propertyId}`)
      .set("Authorization", `Bearer ${buyerToken}`);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  // ------------------------------------
  // PROPERTY DISCOVERY INTEGRATION TESTS
  // ------------------------------------

  it("should allow public users to browse approved properties", async () => {
    await createApprovedProperty();

    const response = await request(app)
      .get("/api/v1/properties");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.properties).toHaveLength(1);
    expect(response.body.data.properties[0].status).toBe("approved");
  });

  it("should only return approved properties", async () => {
    await createApprovedProperty({
      title: "Approved Apartment",
      status: "approved",
    });

    await createApprovedProperty({
      title: "Draft Apartment",
      status: "draft",
    });

    await createApprovedProperty({
      title: "Pending Apartment",
      status: "pending",
    });

    await createApprovedProperty({
      title: "Archived Apartment",
      status: "archived",
    });

    const response = await request(app)
      .get("/api/v1/properties");

    expect(response.status).toBe(200);

    expect(response.body.data.properties).toHaveLength(1);

    expect(response.body.data.properties[0].title).toBe(
      "Approved Apartment"
    );
  });

  it("should search approved properties by title", async () => {
    await createApprovedProperty({
      title: "Luxury Apartment Delhi",
    });

    await createApprovedProperty({
      title: "Family Villa Mumbai",
    });

    const response = await request(app)
      .get("/api/v1/properties?search=luxury");

    expect(response.status).toBe(200);
    expect(response.body.data.properties).toHaveLength(1);

    expect(response.body.data.properties[0].title).toBe(
      "Luxury Apartment Delhi"
    );
  });

  it("should filter properties by city and listing type", async () => {
    await createApprovedProperty({
      title: "Delhi Apartment",
      listingType: "sale",
      address: {
        city: "New Delhi",
      },
    });

    await createApprovedProperty({
      title: "Delhi Rental Apartment",
      listingType: "rent",
      address: {
        city: "New Delhi",
      },
    });

    await createApprovedProperty({
      title: "Mumbai Apartment",
      listingType: "sale",
      address: {
        city: "Mumbai",
      },
    });

    const response = await request(app)
      .get(
        "/api/v1/properties?city=New%20Delhi&listingType=sale"
      );

    expect(response.status).toBe(200);
    expect(response.body.data.properties).toHaveLength(1);

    expect(response.body.data.properties[0].title).toBe(
      "Delhi Apartment"
    );
  });

  it("should filter properties by minimum and maximum price", async () => {
    await createApprovedProperty({
      title: "Budget Apartment",
      price: 2000000,
    });

    await createApprovedProperty({
      title: "Mid Range Apartment",
      price: 5000000,
    });

    await createApprovedProperty({
      title: "Luxury Apartment",
      price: 10000000,
    });

    const response = await request(app)
      .get(
        "/api/v1/properties?minPrice=3000000&maxPrice=7000000"
      );

    expect(response.status).toBe(200);
    expect(response.body.data.properties).toHaveLength(1);

    expect(response.body.data.properties[0].price).toBe(5000000);
  });

  it("should sort properties by price in ascending order", async () => {
    await createApprovedProperty({
      title: "Expensive Apartment",
      price: 9000000,
    });

    await createApprovedProperty({
      title: "Affordable Apartment",
      price: 3000000,
    });

    await createApprovedProperty({
      title: "Mid Range Apartment",
      price: 6000000,
    });

    const response = await request(app)
      .get("/api/v1/properties?sort=price_asc");

    expect(response.status).toBe(200);

    const prices = response.body.data.properties.map(
      (property) => property.price
    );

    expect(prices).toEqual([3000000, 6000000, 9000000]);
  });

  it("should paginate discovery results correctly", async () => {
    await createApprovedProperty({
      title: "Apartment One",
      price: 2000000,
    });

    await createApprovedProperty({
      title: "Apartment Two",
      price: 3000000,
    });

    await createApprovedProperty({
      title: "Apartment Three",
      price: 4000000,
    });

    const response = await request(app)
      .get("/api/v1/properties?page=1&limit=2&sort=price_asc");

    expect(response.status).toBe(200);

    expect(response.body.data.properties).toHaveLength(2);

    expect(response.body.data.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });
  });

  it("should reject invalid discovery query parameters", async () => {
    const response = await request(app)
      .get("/api/v1/properties?propertyType=invalid");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

});
