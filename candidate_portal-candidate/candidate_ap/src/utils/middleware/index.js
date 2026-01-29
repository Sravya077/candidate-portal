export * from './cacheMiddleware.js';
export * from './csrfMiddleware.js';
export * from './errorMiddleware.js';
export * from './loggerMiddleware.js';
export * from './refreshMiddleware.js';
export * from './authMiddleware.jsx';

import { loggerMiddleware } from './loggerMiddleware.js';
import { errorMiddleware } from './errorMiddleware.js';
import { refreshMiddleware } from './refreshMiddleware.js';
import { csrfMiddleware } from './csrfMiddleware.js';

export const combineMiddlewares = (...middlewares) => {
  return (next, options = {}) => {
    return middlewares.reduceRight(
      (acc, middleware) => {
        return middleware(acc, options);
      },
      next
    );
  };
};

export const createDefaultMiddlewareStack = () => {
  return combineMiddlewares(
    loggerMiddleware,
    errorMiddleware,
    refreshMiddleware,
    csrfMiddleware
  );
};

