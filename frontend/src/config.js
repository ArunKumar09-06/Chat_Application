export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
export const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  window.location.origin
).replace(/\/+$/, "");
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || BACKEND_URL;
