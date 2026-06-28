// Unified API Client for CiviConnect using native Fetch API.
// Provides a standard, zero-dependency alternative to Axios that is fully compatible with React 19.

const API_URL = "/api"; // Standard proxy relative URL

interface FetchOptions extends RequestInit {
  body?: any;
}

export async function apiRequest<T = any>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const token = localStorage.getItem("token");
  
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === "object") {
    config.body = JSON.stringify(options.body);
  } else if (options.body) {
    config.body = options.body;
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  get: <T = any>(endpoint: string, options?: Omit<FetchOptions, "method">) => 
    apiRequest<T>(endpoint, { ...options, method: "GET" }),
    
  post: <T = any>(endpoint: string, body?: any, options?: Omit<FetchOptions, "method" | "body">) => 
    apiRequest<T>(endpoint, { ...options, method: "POST", body }),
    
  put: <T = any>(endpoint: string, body?: any, options?: Omit<FetchOptions, "method" | "body">) => 
    apiRequest<T>(endpoint, { ...options, method: "PUT", body }),
    
  delete: <T = any>(endpoint: string, options?: Omit<FetchOptions, "method">) => 
    apiRequest<T>(endpoint, { ...options, method: "DELETE" }),
};
