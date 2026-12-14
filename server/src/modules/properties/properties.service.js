
import mongoose from "mongoose";
import AppError from "../../utils/AppError.js";
import propertiesRepository from "./properties.repository.js";

const createProperty = async (ownerId, propertyData) => {
  if (!mongoose.isValidObjectId(ownerId)) {
    throw new AppError("Invalid owner ID", 400);
  }

  return propertiesRepository.create({
    ...propertyData,
    owner: ownerId,
    status: "draft",
  });
};

const getPropertyById = async (propertyId, user) => {
  if (!mongoose.isValidObjectId(propertyId)) {
    throw new AppError("Invalid property ID", 400);
  }

  const property = await propertiesRepository.findById(propertyId);

  if (!property) {
    throw new AppError("Property not found", 404);
  }


  const isOwner =
  user && property.owner.toString() === user.id;

const isAdmin = user?.role === "admin";

  // Non-approved properties are visible only to their owner or admin.
  if (property.status !== "approved" && !isOwner && !isAdmin) {
    throw new AppError("Property not found", 404);
  }

  return property;
};

const getMyProperties = async (ownerId, options = {}) => {
  if (!mongoose.isValidObjectId(ownerId)) {
    throw new AppError("Invalid owner ID", 400);
  }

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));
  const skip = (page - 1) * limit;

  const [properties, total] = await Promise.all([
    propertiesRepository.findByOwner(ownerId, { skip, limit }),
    propertiesRepository.countByOwner(ownerId),
  ]);

  return {
    properties,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const updateProperty = async (propertyId, ownerId, updateData) => {
  if (
    !mongoose.isValidObjectId(propertyId) ||
    !mongoose.isValidObjectId(ownerId)
  ) {
    throw new AppError("Invalid property or owner ID", 400);
  }

  const property = await propertiesRepository.findByIdAndOwner(
    propertyId,
    ownerId
  );

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  if (["archived", "rejected"].includes(property.status)) {
    throw new AppError(
      "This property cannot be edited in its current status",
      400
    );
  }

  // Any owner edit requires admin review again.
  const updatedProperty = await propertiesRepository.updateByIdAndOwner(
    propertyId,
    ownerId,
    {
      ...updateData,
      status: "pending",
      rejectionReason: null,
      reviewedBy: null,
      reviewedAt: null,
    }
  );

  return updatedProperty;
};

const archiveProperty = async (propertyId, ownerId) => {
  if (
    !mongoose.isValidObjectId(propertyId) ||
    !mongoose.isValidObjectId(ownerId)
  ) {
    throw new AppError("Invalid property or owner ID", 400);
  }

  const property = await propertiesRepository.updateByIdAndOwner(
    propertyId,
    ownerId,
    { status: "archived" }
  );

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  return property;
};



const discoverProperties = async (filters = {}) => {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(filters.limit) || 10)
    );
  
    const skip = (page - 1) * limit;
  
    // Pass only discovery filters to the repository.
    const discoveryFilters = {
      search: filters.search,
      city: filters.city,
      propertyType: filters.propertyType,
      listingType: filters.listingType,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      bedrooms: filters.bedrooms,
      bathrooms: filters.bathrooms,
      sort: filters.sort || "newest",
      skip,
      limit,
    };
  
    const [properties, total] = await Promise.all([
      propertiesRepository.findApprovedProperties(discoveryFilters),
      propertiesRepository.countApprovedProperties(discoveryFilters),
    ]);
  
    return {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  };

  
const propertiesService = {
  createProperty,
  getPropertyById,
  getMyProperties,
  updateProperty,
  archiveProperty,
  discoverProperties
};

export default propertiesService;
