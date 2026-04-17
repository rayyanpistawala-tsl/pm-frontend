import { apiFetch } from "./client";

export const createAds = (prompt, dryRun, brandKey) =>
  apiFetch("/ads/create", { method: "POST", body: JSON.stringify({ prompt, dryRun, brandKey }) });
