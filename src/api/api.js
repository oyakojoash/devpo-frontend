import axios from 'axios';

const baseURL = process.env.REACT_APP_API_BASE_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://devpo-backend-production.up.railway.app");


const API = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
});

// Export base URL for image construction
export const API_BASE_URL = baseURL;

export default API;
