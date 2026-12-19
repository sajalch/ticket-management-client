import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
  timeout: 15000,
});

export function getErrorMessage(e: unknown) {
  if (axios.isAxiosError(e)) return e.response?.data?.message || e.message;
  return e instanceof Error ? e.message : "Something went wrong";
}
export default api;
