import { isTokenExpired, refreshAccessToken } from '../refreshToken.js';
import { getAccessToken } from '../csrf.js';

export const refreshMiddleware = (next, options = {}) => {
  return async (endpoint, requestOptions = {}) => {
    const accessToken = getAccessToken();
    
    // Check if token is expired before making request
    if (accessToken && isTokenExpired(accessToken)) {
      console.log('Token expired, refreshing before request...');
      const refreshResult = await refreshAccessToken();
      
      if (!refreshResult.success) {
        throw new Error(refreshResult.error || 'Token refresh failed');
      }
    }

    return next(endpoint, requestOptions);
  };
};

export const createRefreshMiddleware = (options = {}) => {
  return (next) => refreshMiddleware(next, options);
};

