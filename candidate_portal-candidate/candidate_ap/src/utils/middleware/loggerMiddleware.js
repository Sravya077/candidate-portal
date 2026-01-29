export const loggerMiddleware = (next, options = {}) => {
  return async (endpoint, requestOptions = {}) => {
    const shouldLog = options.logRequests !== false;
    
    if (shouldLog) {
      console.log('API Request:', {
        endpoint,
        method: requestOptions.method || 'GET',
        timestamp: new Date().toISOString(),
      });
    }

    const startTime = Date.now();
    const response = await next(endpoint, requestOptions);
    const duration = Date.now() - startTime;

    if (shouldLog) {
      console.log('API Response:', {
        endpoint,
        method: requestOptions.method || 'GET',
        duration: `${duration}ms`,
        timestamp: new Date().toISOString(),
      });
    }

    return response;
  };
};

export const createLoggerMiddleware = (options = {}) => {
  return (next) => loggerMiddleware(next, options);
};

