import { apiFetch } from "./client";

export const getAdminUsers = () => apiFetch("/admin/users");
