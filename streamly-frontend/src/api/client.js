
import axios from "axios";

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        (import.meta.env.DEV
            ? "http://localhost:8000/api/v1"
            : "https://backend-series-for-setup-3.onrender.com/api/v1"),
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("streamly_access_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const payload = (response) =>
    response?.data?.data ?? response?.data ?? response;

export const errorMessage = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error.message ||
    "Something went wrong";

export default api;
