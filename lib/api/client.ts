import axios, { AxiosInstance, AxiosResponse } from "axios";
import { getSession } from "next-auth/react";

const API_TIMEOUT = 10000;

export const authClient: AxiosInstance = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_REQUEST_BACKEND_API_URL}/api`,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

export const backendClient: AxiosInstance = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api`,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Lynuxx* - Chat API Client
 * Uses NEXT_PUBLIC_LOGISTICS_AUTH_BACKEND_API_URL for chat endpoints
 */
export const chatApiClient: AxiosInstance = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_LOGISTICS_AUTH_BACKEND_API_URL}`,
  timeout: API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add JWT token to auth requests
authClient.interceptors.request.use(
  async config => {
    const session = await getSession();
    if (session?.user?.accessToken) {
      config.headers.Authorization = `Bearer ${session.user.accessToken}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Add JWT token to backend requests
backendClient.interceptors.request.use(
  async config => {
    const session = await getSession();
    if (session?.user?.accessToken) {
      config.headers.Authorization = `Bearer ${session.user.accessToken}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

/**
 * Lynuxx* - Add JWT token to chat API requests
 */
chatApiClient.interceptors.request.use(
  async config => {
    const session = await getSession();
    if (session?.user?.accessToken) {
      config.headers.Authorization = `Bearer ${session.user.accessToken}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

authClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  error => {
    if (error.response?.status === 401) {
      console.error("Unauthorized access - Auth API");
      // You may want to redirect to login or refresh token here
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

backendClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  error => {
    if (error.response?.status === 401) {
      console.error("Unauthorized access - Backend API");
      // You may want to redirect to login or refresh token here
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Lynuxx* - Chat API response interceptor
 */
chatApiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  error => {
    if (error.response?.status === 401) {
      console.error("Unauthorized access - Chat API");
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
