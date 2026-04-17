import { apiFetch } from "./client";

export const login = (username, password) =>
  apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ username, password }) });

export const getMe = () => apiFetch("/auth/me");
