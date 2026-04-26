// Axios instance
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // API base URL
  withCredentials: true,                // Send cookies with requests
});

export default api;