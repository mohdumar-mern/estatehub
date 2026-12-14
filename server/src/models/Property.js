
import mongoose from "mongoose";

const propertyImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
    alt: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
  },
  { _id: true }
);

const propertyAddressSchema = new mongoose.Schema(
  {
    street: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    locality: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    postalCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 12,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      default: "India",
    },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 5000,
    },

    propertyType: {
      type: String,
      required: true,
      enum: ["apartment", "house", "villa", "plot", "commercial"],
    },

    listingType: {
      type: String,
      required: true,
      enum: ["sale", "rent"],
    },

    price: {
      type: Number,
      required: true,
      min: 1,
    },

    address: {
      type: propertyAddressSchema,
      required: true,
    },

    bedrooms: {
      type: Number,
      min: 0,
      default: 0,
    },

    bathrooms: {
      type: Number,
      min: 0,
      default: 0,
    },

    area: {
      type: Number,
      required: true,
      min: 1,
    },

    areaUnit: {
      type: String,
      enum: ["sqft", "sqm", "sqyd"],
      default: "sqft",
    },

    amenities: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 50,
        },
      ],
      default: [],
    },

    images: {
      type: [propertyImageSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected", "archived"],
      default: "draft",
      index: true,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common property discovery queries.
propertySchema.index({
  status: 1,
  listingType: 1,
  propertyType: 1,
  "address.city": 1,
});

propertySchema.index({
  status: 1,
  price: 1,
});

propertySchema.index({
  owner: 1,
  createdAt: -1,
});

const Property = mongoose.model("Property", propertySchema);

export default Property;
