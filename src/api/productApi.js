import axios from "axios";
import { API_BASE_URL } from "./api";

// Products and images are served by the same backend as the other customer APIs.
export const PRODUCT_API_BASE_URL = API_BASE_URL;

const ProductAPI = axios.create({
  baseURL: PRODUCT_API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

export default ProductAPI;
