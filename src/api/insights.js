import { apiFetch, apiFetchWithTimeout, authFetch } from "./client";
import { USE_MOCK } from "./mock/index";
import { MOCK_REPORT, MOCK_INSIGHTS, MOCK_AI_TEXT } from "./mock/reportData";

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getReport(query) {
  if (USE_MOCK) {
    await delay(600);
    return MOCK_REPORT;
  }
  return apiFetchWithTimeout(`/report?${query}`, 60000);
}

export async function getInsights(query) {
  if (USE_MOCK) {
    await delay(400);
    return MOCK_INSIGHTS;
  }
  return apiFetchWithTimeout(`/insights?${query}`, 60000);
}

export async function getAiAnalysis(query, signal) {
  if (USE_MOCK) {
    await delay(1200);
    // Return a fake Response object that mimics fetch Response
    return new Response(
      JSON.stringify({
        brandKey: "default",
        ai: {
          model: "mock/claude-3.5-sonnet",
          analysis: MOCK_AI_TEXT,
          warning: null,
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
  return authFetch(`/ai-analysis?${query}`, { signal });
}

export const getAnalysisHistory = (brandKey, limit = 20) =>
  apiFetch(`/analysis/history?brandKey=${encodeURIComponent(brandKey)}&limit=${limit}`);

export const getMetaDbStats = (brandKey) =>
  apiFetch(`/admin/meta-db-stats?brandKey=${encodeURIComponent(brandKey)}`);
