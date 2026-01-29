import axios from 'axios';
import { refreshAccessToken, isTokenExpired } from '../utils/refreshToken.js';
import { getAccessToken, removeAccessToken } from '../utils/csrf.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL is not defined. Please set it in candidate_ap/.env');
}
const CANDIDATE_TENANT = 'superadmin'; // Hardcoded as superadmin

function getCookie(name) {
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [cookieName, cookieValue] = cookie.trim().split('=');
    if (cookieName === name) {
      return decodeURIComponent(cookieValue);
    }
  }
  return null;
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Track if we're currently refreshing to avoid multiple simultaneous refresh calls
let isRefreshing = false;
let refreshPromise = null; // Single promise for refresh call
let failedQueue = [];
let refreshAttempts = 0;
let lastRefreshAttempt = 0;
const MAX_REFRESH_ATTEMPTS = 3;
const REFRESH_COOLDOWN_MS = 10000; // 10 seconds cooldown between refresh attempts

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

const canAttemptRefresh = () => {
  const now = Date.now();
  // Reset attempts if enough time has passed since last attempt
  if (now - lastRefreshAttempt > REFRESH_COOLDOWN_MS) {
    console.log('🔄 Refresh cooldown expired, resetting attempt counter');
    refreshAttempts = 0;
  }
  
  const canAttempt = refreshAttempts < MAX_REFRESH_ATTEMPTS;
  if (!canAttempt) {
    const timeUntilReset = REFRESH_COOLDOWN_MS - (now - lastRefreshAttempt);
    console.log(`⏸️ Refresh attempts exhausted (${refreshAttempts}/${MAX_REFRESH_ATTEMPTS}). Wait ${Math.ceil(timeUntilReset / 1000)}s`);
  }
  
  return canAttempt;
};

// Single function to handle refresh - ensures only one call
const handleTokenRefresh = async () => {
  // CRITICAL: Check if already refreshing FIRST, before any other checks
  // This prevents race conditions when multiple 401s occur simultaneously
  if (isRefreshing && refreshPromise) {
    console.log('⏳ Refresh already in progress, waiting for existing refresh...');
    return refreshPromise;
  }

  // Check if we can attempt refresh (only if not already refreshing)
  if (!canAttemptRefresh()) {
    const error = new Error('Too many refresh attempts. Please wait before trying again.');
    console.error('❌ Too many refresh attempts, blocking new refresh');
    return Promise.reject(error);
  }

  // Set flags IMMEDIATELY to prevent race conditions
  isRefreshing = true;
  refreshAttempts++;
  lastRefreshAttempt = Date.now();

  console.log(`🔄 Starting token refresh (attempt ${refreshAttempts}/${MAX_REFRESH_ATTEMPTS})...`);

  // Create and assign the promise IMMEDIATELY (synchronously)
  // This ensures subsequent calls will see refreshPromise and wait
  refreshPromise = (async () => {
    try {
      console.log('📡 Calling POST /auth/refresh API...');
      
      const refreshResult = await refreshAccessToken();

      console.log('📥 Refresh API response:', {
        success: refreshResult.success,
        hasToken: !!refreshResult.accessToken,
        error: refreshResult.error,
      });

      if (refreshResult.success && refreshResult.accessToken) {
        console.log('✅ New access token received successfully');
        
        // Reset attempts on success
        refreshAttempts = 0;
        
        // Process all queued requests with the new token
        processQueue(null, refreshResult.accessToken);
        
        return refreshResult.accessToken;
      } else {
        const errorMessage = refreshResult.error || 'Token refresh failed';
        
        // Handle "too many requests" or "too many login attempts" error
        if (errorMessage.toLowerCase().includes('too many') || 
            errorMessage.toLowerCase().includes('429') ||
            errorMessage.toLowerCase().includes('login attempts')) {
          console.error('❌ Too many requests detected. Stopping refresh attempts.');
          refreshAttempts = MAX_REFRESH_ATTEMPTS; // Block further attempts
          processQueue(new Error(errorMessage), null);
          throw new Error(errorMessage);
        }
        
        // Only logout if refresh token is expired/invalid
        if (errorMessage.includes('expired') || errorMessage.includes('invalid') || errorMessage.includes('not found')) {
          console.error('❌ Refresh token expired or invalid. Logging out...');
          removeAccessToken();
          window.location.href = '/auth';
        }
        
        processQueue(new Error(errorMessage), null);
        throw new Error(errorMessage);
      }
    } catch (error) {
      const errorMessage = error.message || 'Token refresh failed';
      
      // Handle "too many requests" error
      if (errorMessage.toLowerCase().includes('too many') || 
          errorMessage.toLowerCase().includes('429') ||
          errorMessage.toLowerCase().includes('login attempts')) {
        console.error('❌ Too many requests detected. Stopping refresh attempts.');
        refreshAttempts = MAX_REFRESH_ATTEMPTS;
        processQueue(error, null);
        throw error;
      }
      
      if (errorMessage.includes('expired') || errorMessage.includes('invalid')) {
        console.error('❌ Refresh token expired. Logging out...');
        removeAccessToken();
        window.location.href = '/auth';
      }
      
      processQueue(error, null);
      throw error;
    } finally {
      // Reset flags after completion
      isRefreshing = false;
      refreshPromise = null; // Clear the promise after completion
      console.log('🔄 Token refresh process completed');
    }
  })();

  return refreshPromise;
};

axiosInstance.interceptors.request.use(
  async (config) => {
    const xsrfToken = getCookie('XSRF-TOKEN');
    let accessToken = getAccessToken();

    // Check if token is expired before making the request
    // Don't refresh here - let response interceptor handle it to avoid duplicate calls
    // Just use the current token (expired or not) and let 401 trigger refresh

    // Always send cookies with every request (including refresh_token and XSRF-TOKEN)
    // withCredentials: true is set in axiosInstance config, so cookies are sent automatically
    
    if (xsrfToken) {
      config.headers['X-CSRF-Token'] = xsrfToken;
    }

    // Always send access token if available (from login or refresh response)
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
      // Log token usage in development
      if (import.meta.env.DEV) {
        console.log('🔑 Sending access token with request:', {
          url: config.url,
          method: config.method,
          tokenPreview: `${accessToken.substring(0, 30)}...`,
          hasXSRFToken: !!xsrfToken,
        });
      }
    } else {
      console.warn('⚠️ No access token available for request:', config.url);
    }

    // Set tenant ID header for candidate login
    // Backend reads as 'x-tenant-id' (case-insensitive)
    // For candidate login, use 'superadmin' which maps to 'superadmin' database
    config.headers['X-Tenant-ID'] = CANDIDATE_TENANT;
    
    // Ensure cookies are sent (withCredentials is already set in axiosInstance config)
    config.withCredentials = true;

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // CRITICAL: Log ALL errors to debug
    console.log('🔴 INTERCEPTOR TRIGGERED - Error details:', {
      hasResponse: !!error.response,
      status: error.response?.status,
      statusText: error.response?.statusText,
      hasConfig: !!error.config,
      url: error.config?.url || error.config?.baseURL,
      method: error.config?.method,
      _retry: error.config?._retry,
      errorMessage: error.response?.data?.error || error.response?.data?.message || error.message,
    });

    const originalRequest = error.config;

    // Safety check - ensure we have a request config
    if (!originalRequest) {
      console.error('❌ No request config found in error:', error);
      return Promise.reject(error);
    }

    // Handle 429 Too Many Requests - backend rate limiting (NOT a token issue)
    // DO NOT RETRY on 429 errors - just reject immediately to prevent more API calls
    if (error.response?.status === 429) {
      const requestUrl = originalRequest.url || originalRequest.baseURL || 'unknown';
      console.error(`❌ 429 Rate Limit on ${requestUrl} - Too many requests. DO NOT retry.`);
      console.error(`❌ This is NOT a token issue. Backend is rate limiting requests.`);
      // Reject immediately - NO RETRIES to prevent more API calls
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized errors - token expired or invalid
    // This works GLOBALLY for ALL API calls using axiosInstance
    if (error.response?.status === 401) {
      const requestUrl = originalRequest.url || originalRequest.baseURL || 'unknown';
      console.log(`🔍 401 DETECTED on ${requestUrl}, _retry: ${originalRequest._retry}, isRefreshing: ${isRefreshing}`);

      // Skip refresh for login/refresh endpoints to avoid infinite loops
      if (requestUrl.includes('/auth/login') || 
          requestUrl.includes('/auth/candidate/login') || 
          requestUrl.includes('/auth/refresh') ||
          requestUrl.includes('/candidates/initiate') ||
          requestUrl.includes('/candidates/verify-otp') ||
          requestUrl.includes('/candidates/complete-registration')) {
        console.log(`⏭️ Skipping refresh for ${requestUrl} (login/registration endpoint)`);
        return Promise.reject(error);
      }

      // Prevent infinite retry loops - if already retried, reject immediately
      if (originalRequest._retry) {
        console.log(`⏭️ Already retried ${requestUrl}, rejecting to prevent infinite loop`);
        return Promise.reject(error);
      }

      // CRITICAL: If refresh is already in progress, queue this request immediately
      // Don't try to refresh again - just wait for the existing refresh to complete
      if (isRefreshing && refreshPromise) {
        console.log(`⏳ Refresh already in progress, queuing request for ${requestUrl}...`);
        return new Promise((resolve, reject) => {
          failedQueue.push({ 
            resolve: async (token) => {
              try {
                console.log(`✅ Token received from queue, retrying ${requestUrl}...`);
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers['Authorization'] = `Bearer ${token}`;
                // Don't set _retry here - we're using the new token from queue
                const response = await axiosInstance(originalRequest);
                resolve(response);
              } catch (err) {
                // If retry also fails with 401, reject (don't retry again)
                if (err.response?.status === 401) {
                  console.error(`❌ Retry failed with 401 for ${requestUrl}, rejecting`);
                  reject(err);
                } else {
                  reject(err);
                }
              }
            },
            reject: (err) => {
              console.error(`❌ Queued request failed for ${requestUrl}:`, err);
              reject(err);
            }
          });
        });
      }

      // Mark as retry to prevent infinite loops BEFORE attempting refresh
      originalRequest._retry = true;

      const errorMessage = error.response?.data?.error || error.response?.data?.message || '';
      console.log(`🔄 401 Error on ${requestUrl} - Error: "${errorMessage}"`);
      console.log(`📞 CALLING /auth/refresh API NOW...`);

      // Use the single refresh handler - ensures only ONE call to /auth/refresh
      // This works for ALL API calls globally
      try {
        // This will either return existing refresh promise or create a new one
        // If multiple requests fail simultaneously, they all wait for the SAME refresh call
        const newToken = await handleTokenRefresh();
        
        console.log(`✅ Token refreshed successfully! New token received. Retrying ${requestUrl}...`);
        
        // Update the original request with the new access token
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        
        // Don't reset _retry - if this retry also fails, we should reject
        // The _retry flag prevents infinite loops
        
        // Retry the original request with the new token
        console.log(`🔄 Retrying original request: ${requestUrl}`);
        const retryResponse = await axiosInstance(originalRequest);
        return retryResponse;
      } catch (refreshError) {
        console.error(`❌ handleTokenRefresh() failed for ${requestUrl}:`, refreshError.message || refreshError);
        
        // Refresh failed - reject the request
        // Don't logout here - let the component handle the error
        console.error(`❌ Token refresh failed for ${requestUrl}. Error: ${refreshError.message || refreshError}`);
        return Promise.reject(refreshError);
      }
    }

    // For non-401 errors, just reject
    return Promise.reject(error);
  }
);

export default axiosInstance;

