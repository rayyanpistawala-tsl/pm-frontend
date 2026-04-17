const CURRENCY = "INR";

export function currency(v) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 2,
  }).format(Number(v || 0));
}

export function pct(v) {
  return `${Number(v || 0).toFixed(2)}%`;
}

export function formatMetricValue(unit, value) {
  if (value === null || value === undefined || value === "") return "N/A";
  if (unit === "currency") return currency(value);
  if (unit === "percent") return pct(value);
  if (unit === "count") return String(value);
  return Number(value).toFixed(2);
}

export function formatExpiry(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  } catch (_) { return String(iso); }
}

export function defaultMetricsDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function cleanAiText(text) {
  const raw = String(text || "").trim();
  if (!raw) return "No AI analysis.";
  return raw.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]+\n/g, "\n").trim();
}
