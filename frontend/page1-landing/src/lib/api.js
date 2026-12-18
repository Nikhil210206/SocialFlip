// Central API base URL. Override in a .env file with VITE_API_URL.
// Defaults to the backend's port 5050 (port 5000 is taken by macOS Control Center).
export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5050";
