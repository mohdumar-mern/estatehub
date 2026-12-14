
export const sendSuccess = (
  res,
  {
    statusCode = 200,
    message = "Success",
    data = null,
  }
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res,
  {
    statusCode = 500,
    message = "Internal server error",
    errors = null,
  }
) => {
  const response = {
    success: false,
    message,
  };

  if (errors !== null) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};
