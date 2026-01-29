export const errorMiddleware = (next, options = {}) => {
  return async (endpoint, requestOptions = {}) => {
    try {
      const response = await next(endpoint, requestOptions);
      return response;
    } catch (error) {
      // Log error for debugging
      if (options.logErrors !== false) {
        console.error('API Error:', {
          endpoint,
          method: requestOptions.method || 'GET',
          error: error.message,
          status: error.response?.status,
          data: error.response?.data,
        });
      }

      // Re-throw to allow caller to handle
      throw error;
    }
  };
};

export const createErrorMiddleware = (options = {}) => {
  return (next) => errorMiddleware(next, options);
};

