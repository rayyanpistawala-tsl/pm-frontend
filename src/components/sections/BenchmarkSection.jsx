import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/shared/DataTable";
import { getBenchmarkTemplate, runBenchmarkCheck as apiRunCheck } from "@/api/benchmark";
import { getReport } from "@/api/insights";
import { useDashboard } from "@/context/DashboardContext";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  "On Track": "bg-green-50 text-green-700 border-green-200",
  "Watch": "bg-amber-50 text-amber-700 border-amber-200",
  "Action Needed": "bg-red-50 text-red-700 border-red-200",
};

const SIGNAL_STYLES = {
  true: "bg-green-50 text-green-700 border-green-200",
  false: "bg-red-50 text-red-700 border-red-200",
};

export function BenchmarkSection({
  metrics, setMetrics,
  summary, setSummary,
  metricSourceStatus, setMetricSourceStatus,
}) {
  const { buildQuery } = useDashboard();
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadTemplate() {
    setLoading(true);
    try {
      const reportPayload = await getReport(buildQuery({ skipAi: "true", benchmarkCategory: category || "" }));
      const autoBench = reportPayload.report?.benchmark;
      if (autoBench?.metrics?.length) {
        setMetrics(autoBench.metrics);
        setMetricSourceStatus(autoBench.metricSourceStatus || []);
        const s = autoBench.summary || {};
        const missing = Array.isArray(autoBench.missingMetricIds) ? autoBench.missingMetricIds.length : 0;
        const cov = autoBench.coverage || {};
        setSummary(`Auto benchmark — On Track: ${s.onTrack || 0}, Watch: ${s.watch || 0}, Action Needed: ${s.actionNeeded || 0}, Missing: ${missing}, Computed: ${cov.computed || 0}/${cov.total || 14}`);
        return;
      }
    } catch (_) {}
    try {
      const data = await getBenchmarkTemplate(category);
      setCategories(data.categories || []);
      if (data.selectedCategory) setCategory(data.selectedCategory);
      setMetrics(data.metrics || []);
      setMetricSourceStatus([]);
      setSummary("Template mode loaded. Enter current values and click Run Check.");
    } catch (e) {
      setSummary(`Load failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function runCheck() {
    const values = {};
    metrics.forEach((m) => {
      const v = m._inputValue !== undefined ? m._inputValue : (m.currentValue ?? "");
      if (String(v).trim() !== "") values[m.metricId] = String(v).trim();
    });
    try {
      const data = await apiRunCheck(category, values);
      setMetrics(data.metrics || []);
      setMetricSourceStatus([]);
      const s = data.summary || {};
      setSummary(`On Track: ${s.onTrack || 0}, Watch: ${s.watch || 0}, Action Needed: ${s.actionNeeded || 0}, Not Entered: ${s.notEntered || 0}`);
    } catch (e) {
      setSummary(`Check failed: ${e.message}`);
    }
  }

  function updateMetricValue(metricId, val) {
    setMetrics((prev) => prev.map((m) => m.metricId === metricId ? { ...m, _inputValue: val } : m));
  }

  // Columns for benchmark metrics table
  const metricColumns = [
    {
      header: "Stage", key: "stage",
      render: (m) => <span className="text-xs text-muted-foreground whitespace-nowrap">{m.stage}</span>,
    },
    {
      header: "Metric", key: "metric",
      render: (m) => (
        <span className="font-medium text-sm whitespace-nowrap">
          {m.metric} <span className="text-muted-foreground font-normal text-xs">({m.unit || "—"})</span>
        </span>
      ),
    },
    {
      header: "Benchmark", key: "benchmark",
      render: (m) => <span className="text-xs text-muted-foreground">{m.benchmark || m.defaultBenchmarkText || "—"}</span>,
    },
    {
      header: "Current", key: "currentValue",
      render: (m) => (
        <Input
          value={m._inputValue !== undefined ? m._inputValue : (m.currentValue ?? "")}
          onChange={(e) => updateMetricValue(m.metricId, e.target.value)}
          className="w-24 h-7 text-xs"
        />
      ),
    },
    {
      header: "Status", key: "status",
      render: (m) => {
        const cls = STATUS_STYLES[m.status] || "bg-slate-100 text-slate-500 border-slate-200";
        return m.status ? (
          <span className={cn("inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap", cls)}>
            {m.status}
          </span>
        ) : <span className="text-muted-foreground text-xs">—</span>;
      },
    },
    {
      header: "Gap", key: "gap",
      render: (m) => <span className="text-xs text-muted-foreground">{m.gap || "—"}</span>,
    },
    {
      header: "First RCA", key: "firstRcaToInvestigate",
      className: "max-w-[200px]",
      render: (m) => <span className="text-xs text-slate-600">{m.firstRcaToInvestigate || "—"}</span>,
    },
  ];

  // Columns for source status table
  const sourceColumns = [
    { header: "Metric ID", key: "metricId", render: (r) => <span className="text-xs font-mono">{r.metricId}</span> },
    { header: "Metric", key: "metric", render: (r) => <span className="text-sm">{r.metric}</span> },
    { header: "Stage", key: "stage", render: (r) => <span className="text-xs text-muted-foreground">{r.stage || "—"}</span> },
    {
      header: "Signal", key: "hasSignal",
      render: (r) => {
        const cls = SIGNAL_STYLES[String(r.hasSignal)] || "bg-slate-100 text-slate-500 border-slate-200";
        return (
          <span className={cn("inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border", cls)}>
            {r.hasSignal ? "AVAILABLE" : "MISSING"}
          </span>
        );
      },
    },
    { header: "Source Status", key: "sourceStatus", render: (r) => <span className="text-xs text-muted-foreground">{r.sourceStatus || "—"}</span> },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="font-semibold text-sm mb-3">D2C Benchmark Checker</h3>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <label className="text-xs text-muted-foreground">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-8 border border-border rounded-lg px-3 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="">All</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <Button size="sm" className="h-8" onClick={loadTemplate} disabled={loading}>
            {loading ? "Loading…" : "Load / Refresh"}
          </Button>
          <Button size="sm" variant="outline" className="h-8" onClick={runCheck}>Run Check</Button>
        </div>
        {summary && <p className="text-xs text-muted-foreground">{summary}</p>}
      </div>

      {/* Source status table */}
      {metricSourceStatus.length > 0 && (
        <DataTable
          data={metricSourceStatus}
          columns={sourceColumns}
          searchKeys={["metricId", "metric", "stage", "sourceStatus"]}
          defaultPageSize={10}
          title="Metric Data Source Status"
          subtitle="Signal availability for each benchmark metric."
        />
      )}

      {/* Benchmark metrics table */}
      <DataTable
        data={metrics}
        columns={metricColumns}
        searchKeys={["metric", "stage", "status"]}
        defaultPageSize={10}
        title="Benchmark Metrics"
        subtitle="Enter current values and click Run Check to evaluate."
        emptyMessage='No benchmark data. Click "Load / Refresh".'
      />
    </div>
  );
}
