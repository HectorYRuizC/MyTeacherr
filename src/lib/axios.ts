import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

// SIEMPRE agrega el token automáticamente
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");

  console.log("TOKEN ENVIADO:", token); // <-- IMPORTANTE PARA DEBUG

  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

export default API;
