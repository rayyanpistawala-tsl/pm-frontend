import { apiFetch } from "./client";

export const getBenchmarkTemplate = (category = "") =>
  apiFetch(`/benchmark/template${category ? `?category=${encodeURIComponent(category)}` : ""}`);

export const runBenchmarkCheck = (category, values) =>
  apiFetch("/benchmark/check", { method: "POST", body: JSON.stringify({ category, values }) });
