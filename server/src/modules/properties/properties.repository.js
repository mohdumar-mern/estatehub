
import Property from "../../models/Property.js";

// Escape special regex characters from user input.
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create property.
const create = async (propertyData) => {
  return Property.create(propertyData);
};

// Find property by ID.
const findById = async (propertyId) => {
  return Property.findById(propertyId);
};

// Find property belonging to a specific owner.
const findByIdAndOwner = async (propertyId, ownerId) => {
  return Property.findOne({
    _id: propertyId,
    owner: ownerId,
  });
};

// Find all properties belonging to an owner.
const findByOwner = async (ownerId, options = {}) => {
  const { skip = 0, limit = 10 } = options;

  return Property.find({ owner: ownerId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
};

// Update property only when it belongs to the owner.
const updateByIdAndOwner = async (
  propertyId,
  ownerId,
  updateData
) => {
  return Property.findOneAndUpdate(
    {
      _id: propertyId,
      owner: ownerId,
    },
    {
      $set: updateData,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );
};

// Update property by ID.
const updateById = async (propertyId, updateData) => {
  return Property.findByIdAndUpdate(
    propertyId,
    {
      $set: updateData,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );
};

// Count owner's properties.
const countByOwner = async (ownerId) => {
  return Property.countDocuments({
    owner: ownerId,
  });
};

// Build approved property discovery filters.
const buildApprovedPropertyQuery = (filters = {}) => {
  const {
    search,
    city,
    propertyType,
    listingType,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
  } = filters;

  const query = {
    status: "approved",
  };

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
    ];
  }

  if (city) {
    query["address.city"] = new RegExp(
      `^${escapeRegex(city)}$`,
      "i"
    );
  }

  if (propertyType) {
    query.propertyType = propertyType;
  }

  if (listingType) {
    query.listingType = listingType;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};

    if (minPrice !== undefined) {
      query.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      query.price.$lte = maxPrice;
    }
  }

  if (bedrooms !== undefined) {
    query.bedrooms = bedrooms;
  }

  if (bathrooms !== undefined) {
    query.bathrooms = bathrooms;
  }

  return query;
};

// Find approved properties with filters, sorting and pagination.
const findApprovedProperties = async (filters = {}) => {
  const {
    sort = "newest",
    skip = 0,
    limit = 10,
  } = filters;

  const sortOptions = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    price_asc: { price: 1, _id: 1 },
    price_desc: { price: -1, _id: -1 },
  };

  const query = buildApprovedPropertyQuery(filters);

  return Property.find(query)
    .sort(sortOptions[sort] || sortOptions.newest)
    .skip(skip)
    .limit(limit);
};

// Count approved properties matching the same filters.
const countApprovedProperties = async (filters = {}) => {
  const query = buildApprovedPropertyQuery(filters);

  return Property.countDocuments(query);
};

const propertiesRepository = {
  create,
  findById,
  findByIdAndOwner,
  findByOwner,
  updateByIdAndOwner,
  updateById,
  countByOwner,

  // Discovery
  findApprovedProperties,
  countApprovedProperties,
};

export default propertiesRepository;
