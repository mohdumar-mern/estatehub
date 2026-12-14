
import { sendSuccess } from "../../utils/response.js";
import propertiesService from "./properties.service.js";

const createProperty = async (req, res, next) => {
  try {
    const property = await propertiesService.createProperty(
      req.user.id,
      req.validatedBody
    );

    return sendSuccess(res, {
      statusCode: 201,
      message: "Property created successfully",
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

const getPropertyById = async (req, res, next) => {
  try {
    const property = await propertiesService.getPropertyById(
      req.params.propertyId,
      req.user
    );

    return sendSuccess(res, {
      statusCode: 200,
      message: "Property fetched successfully",
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

const getMyProperties = async (req, res, next) => {
  try {
    const result = await propertiesService.getMyProperties(
      req.user.id,
      req.query
    );

    return sendSuccess(res, {
      statusCode: 200,
      message: "Your properties fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateProperty = async (req, res, next) => {
  try {
    const property = await propertiesService.updateProperty(
      req.params.propertyId,
      req.user.id,
      req.validatedBody
    );

    return sendSuccess(res, {
      statusCode: 200,
      message: "Property updated successfully and submitted for review",
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

const archiveProperty = async (req, res, next) => {
  try {
    const property = await propertiesService.archiveProperty(
      req.params.propertyId,
      req.user.id
    );

    return sendSuccess(res, {
      statusCode: 200,
      message: "Property archived successfully",
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};


const discoverProperties = async (req, res, next) => {
    try {
      const result = await propertiesService.discoverProperties(
        req.validatedQuery
      );
  
      return sendSuccess(res, {
        statusCode: 200,
        message: "Properties fetched successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  

const propertiesController = {
  createProperty,
  getPropertyById,
  getMyProperties,
  updateProperty,
  archiveProperty,
  discoverProperties
};

export default propertiesController;
