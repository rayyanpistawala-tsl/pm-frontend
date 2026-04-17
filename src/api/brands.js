import { apiFetch } from "./client";
import { USE_MOCK } from "./mock/index";
import { MOCK_BRANDS } from "./mock/reportData";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getBrands() {
  if (USE_MOCK) {
    await delay(200);
    return MOCK_BRANDS;
  }
  return apiFetch("/brands");
}

export const adminGetBrands = (live = false) =>
  apiFetch(`/admin/brands${live ? "?live=1" : ""}`);

export const adminSaveBrand = (payload) =>
  apiFetch("/admin/brands", { method: "POST", body: JSON.stringify(payload) });

export const adminRefreshToken = (key) =>
  apiFetch(`/admin/brands/${encodeURIComponent(key)}/refresh-token`, { method: "POST", body: "{}" });

export const adminDeleteBrand = (key) =>
  apiFetch(`/admin/brands/${encodeURIComponent(key)}`, { method: "DELETE" });
