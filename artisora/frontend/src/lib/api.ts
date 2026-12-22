import axios from "axios";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "/api" : "http://localhost:5002/api");
export const MEDIA_BASE_URL = API_BASE_URL.startsWith("http") ? API_BASE_URL.replace(/\/api\/?$/, "") : "";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("artisora_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    let guestId = localStorage.getItem("artisora_guest_id");
    if (!guestId) {
      guestId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem("artisora_guest_id", guestId);
    }
    config.headers["x-guest-session"] = guestId;
  }
  return config;
});

export function resolveImageUrl(url?: string): string {
  if (!url) return "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80";
  if (url.startsWith("/uploads/")) return `${MEDIA_BASE_URL}${url}`;
  return url;
}

export function extractErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  const anyErr = err as { response?: { data?: { message?: string } }; message?: string };
  return anyErr?.response?.data?.message || anyErr?.message || fallback;
}
