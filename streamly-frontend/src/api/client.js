
import axios from "axios";

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://localhost:8000/api/v1"
        : "https://backend-series-for-setup-3.onrender.com/api/v1"
    );
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});
// Attach access token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("streamly_access_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Extract API response data
export const payload = (response) =>
    response?.data?.data ?? response?.data ?? response;

// Extract error message
export const errorMessage = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error.message ||
    "Something went wrong";

export default api;
