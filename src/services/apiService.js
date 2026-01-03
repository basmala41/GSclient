import {
  ENV_CONFIG,
  API_ENDPOINTS,
  HTTP_METHODS,
  DEFAULT_HEADERS,
  IMAGE_UPLOAD_CONFIG,
  getAuthHeaders,
  getImageUploadHeaders,
  buildUrl,
  buildImageUrl,
  REQUEST_CONFIG,
} from "../constants/config";

class ApiService {
  constructor() {
    this.baseURL = ENV_CONFIG.BASE_URL;
    this.imageBaseURL = IMAGE_UPLOAD_CONFIG.BASE_URL;
    this.retries = REQUEST_CONFIG.retries;
    this.retryDelay = REQUEST_CONFIG.retryDelay;
  }

  async request(url, options = {}, retryCount = 0) {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      options.timeout || REQUEST_CONFIG.timeout
    );
    const startTime = Date.now();
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const duration = Date.now() - startTime;
      if (!response.ok) {
        // Handle specific HTTP errors
        if (response.status === 401) {
          throw new Error("Unauthorized");
        }
        if (response.status === 500) {
          throw new Error("Server error");
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);

      // Retry logic for timeouts and network errors
      if (
        retryCount < this.retries &&
        (error.name === "AbortError" || error.message.includes("network"))
      ) {
        await new Promise((resolve) => setTimeout(resolve, this.retryDelay));
        return this.request(url, options, retryCount + 1);
      }

      if (error.name === "AbortError") {
        throw new Error(`Request timeout after ${REQUEST_CONFIG.timeout}ms`);
      }

      throw error;
    }
  }

  async get(endpoint, params = {}, token = null, timeout = null) {
    const url = buildUrl(endpoint, params);
    const headers = token ? getAuthHeaders(token) : DEFAULT_HEADERS;

    return this.request(url, {
      method: HTTP_METHODS.GET,
      headers,
      timeout: timeout || REQUEST_CONFIG.timeout,
    });
  }

  async post(endpoint, data = {}, token = null, params = {}) {
    const url = buildUrl(endpoint, params);
    const headers = token ? getAuthHeaders(token) : DEFAULT_HEADERS;

    return this.request(url, {
      method: HTTP_METHODS.POST,
      headers,
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data = {}, token = null) {
    const url = buildUrl(endpoint);
    const headers = token ? getAuthHeaders(token) : DEFAULT_HEADERS;

    return this.request(url, {
      method: HTTP_METHODS.PUT,
      headers,
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint, token = null) {
    const url = buildUrl(endpoint);
    const headers = token ? getAuthHeaders(token) : DEFAULT_HEADERS;

    return this.request(url, {
      method: HTTP_METHODS.DELETE,
      headers,
    });
  }

  async uploadImage(endpoint, formData, token = null, timeout = null) {
    const url = buildImageUrl(endpoint);
    const headers = getImageUploadHeaders(token);

    return this.request(url, {
      method: HTTP_METHODS.POST,
      headers,
      body: formData,
      timeout: timeout || REQUEST_CONFIG.imageTimeout,
    });
  }

  async login(username, password) {
    return this.post(API_ENDPOINTS.AUTH.LOGIN, {
      username,
      password,
    }, null);
  }

async getClients(token) {
  return this.get(API_ENDPOINTS.CLIENTS.GET_CLIENTS, {}, token);
}
async addBranch(token, data) {
  return this.post(API_ENDPOINTS.CLIENTS.ADD_BRANCH, data, token);
}

async editBranch(token, data) {
  return this.put(API_ENDPOINTS.CLIENTS.EDIT_BRANCH, data, token);
}
  // Utility method for consistent error handling
  getErrorMessage(error) {
    if (error.message) {
      // Handle specific error types
      if (error.message.includes('timeout')) {
        return 'Request timed out. Please check your connection and try again.';
      }
      if (error.message.includes('401')) {
        return 'Authentication failed. Please log in again.';
      }
      if (error.message.includes('403')) {
        return 'You do not have permission to perform this action.';
      }
      if (error.message.includes('500')) {
        return 'Server error. Please try again later.';
      }
      return error.message;
    }

    return 'An unexpected error occurred. Please try again.';
  }

  
}

// Export singleton instance
export default new ApiService();
