import { useEffect, useState, useCallback, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { GlobalLoader } from "@/components/shared/GlobalLoader";
import { SummaryCards } from "@/components/sections/SummaryCards";
import { TopIssuesTable } from "@/components/sections/TopIssuesTable";
import { ProductTable } from "@/components/sections/ProductTable";
import { VisualSnapshot } from "@/components/sections/VisualSnapshot";
import { CampaignsTable } from "@/components/sections/CampaignsTable";
import { BenchmarkSection } from "@/components/sections/BenchmarkSection";
import { AnalysisSection } from "@/components/sections/AnalysisSection";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { AdminUsersSection } from "@/components/sections/AdminUsersSection";
import { DbStatsSection } from "@/components/sections/DbStatsSection";
import { getBrands } from "@/api/brands";
import { getReport, getInsights, getAiAnalysis } from "@/api/insights";
import { getBenchmarkTemplate } from "@/api/benchmark";
import { cleanAiText, currency, pct } from "@/lib/format";
import { useDashboard } from "@/context/DashboardContext";
import { useAuth } from "@/context/AuthContext";
import { USE_MOCK } from "@/api/mock/index";

export function Dashboard() {
  const {
    brandKey, setBrands,
    buildQuery, populateScopeFilters,
    activeSection,
    datePreset, metricsDate, campaignId, adId,
  } = useDashboard();
  const { isBrandAdmin } = useAuth();

  const [loading, setLoading] = useState(false);
  const [loaderText, setLoaderText] = useState("Loading...");
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [error, setError] = useState("");
  const [syncLine, setSyncLine] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [summaryCards, setSummaryCards] = useState([]);
  const [issues, setIssues] = useState([]);
  const [products, setProducts] = useState([]);
  const [issueBreakdown, setIssueBreakdown] = useState({});
  const [insights, setInsights] = useState([]);

  const [benchMetrics, setBenchMetrics] = useState([]);
  const [benchSummary, setBenchSummary] = useState("No benchmark run yet.");
  const [metricSourceStatus, setMetricSourceStatus] = useState([]);

  const [aiText, setAiText] = useState("Loading...");
  const [aiMeta, setAiMeta] = useState("Model: loading");

  const loadSeqRef = useRef(0);
  const debounceRef = useRef(null);
  const hasMountedRef = useRef(false);
  const loadDashboardRef = useRef(null);

  async function loadBrands() {
    try {
      const data = await getBrands();
      setBrands(data.brands || []);
    } catch (_) {}
  }

  async function loadAiAnalysis(summary, query) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 60000);
      const res = await getAiAnalysis(query, controller.signal);
      clearTimeout(timer);
      let payload = {};
      try { payload = await res.json(); } catch (_) {}
      if (!res.ok) throw new Error(payload.error || `AI failed (${res.status})`);
      const ai = payload.ai || {};
      const body = cleanAiText(ai.analysis);
      const header = [
        "AI STRATEGIC ANALYSIS",
        `Brand: ${payload.brandKey || ""}`,
        `Focus: Spend ${currency(summary?.spend || 0)}, CTR ${pct(summary?.ctr || 0)}, CPC ${currency(summary?.cpc || 0)}`,
        "",
      ].join("\n");
      setAiText(`${header}${body}`);
      setAiMeta(`Model: ${ai.model || "none"}${ai.warning ? ` | Warning: ${ai.warning}` : ""}`);
    } catch (e) {
      setAiText("AI analysis unavailable right now.");
      setAiMeta(`Model: none | ${e.message}`);
    }
  }

  const loadDashboard = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setLoaderText("Loading selected brand data...");
    setError("");
    setSyncLine("");

    const query = buildQuery({ skipAi: "true" });
    let summaryForAi = {};
    let needBenchmarkFallback = false;

    try {
      const data = await getReport(query);
      if (seq !== loadSeqRef.current) return;

      summaryForAi = data.summary || {};
      const report = data.report || {};
      const ms = data.summary?.metaSync;

      if (ms?.error) setSyncLine(`Meta→DB sync failed: ${ms.error}`);
      else if (ms?.pending) setSyncLine(ms.message || "Meta→DB sync running in background.");
      else if (ms && ms.enabled === false) setSyncLine("Neon/Postgres sync inactive: set DATABASE_URL on the server.");
      else if (ms?.enabled) setSyncLine(`Meta→DB sync: pulled ${ms.insightRows || 0} insight rows; saved ${ms.snapshotsInserted || 0} snapshots; upserted ${ms.campaigns || 0} campaigns, ${ms.adsets || 0} ad sets, ${ms.ads || 0} ads.`);

      if (data.summary?.tokenValidationWarning) setError(data.summary.tokenValidationWarning);

      setSummaryCards(report.executiveSummary || []);
      setIssues(report.topIssues || []);
      setProducts(report.productPerformance || []);
      setIssueBreakdown(report.issueBreakdown || {});

      const bench = report.benchmark;
      if (bench?.metrics?.length) {
        setBenchMetrics(bench.metrics);
        setMetricSourceStatus(bench.metricSourceStatus || []);
        const s = bench.summary || {};
        const missing = Array.isArray(bench.missingMetricIds) ? bench.missingMetricIds.length : 0;
        const cov = bench.coverage || {};
        setBenchSummary(`Auto benchmark — On Track: ${s.onTrack || 0}, Watch: ${s.watch || 0}, Action Needed: ${s.actionNeeded || 0}, Missing: ${missing}, Computed: ${cov.computed || 0}/${cov.total || 14}`);
      } else {
        setMetricSourceStatus([]);
        needBenchmarkFallback = true;
      }
    } catch (e) {
      if (seq !== loadSeqRef.current) return;
      setError(`Dashboard load failed: ${e.message}`);
      setSummaryCards([]); setIssues([]); setProducts([]); setIssueBreakdown({});
      setAiText("No AI analysis."); setAiMeta("Model: none");
      setMetricSourceStatus([]); setInsights([]);
      setLoading(false);
      return;
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
    }

    // AI — background, non-blocking
    setAiText("Analyzing with AI…");
    setAiMeta("Model: loading");
    loadAiAnalysis(summaryForAi, buildQuery());

    // Insights table
    setInsightsLoading(true);
    try {
      const insightPayload = await getInsights(buildQuery());
      if (seq !== loadSeqRef.current) return;
      const rows = insightPayload.insights || [];
      setInsights(rows);
      populateScopeFilters(rows);
    } catch (_) {
      if (seq === loadSeqRef.current) setInsights([]);
    } finally {
      if (seq === loadSeqRef.current) setInsightsLoading(false);
    }

    // Benchmark fallback
    if (needBenchmarkFallback) {
      try {
        const data = await getBenchmarkTemplate();
        setBenchMetrics(data.metrics || []);
        setMetricSourceStatus([]);
        if (!data.available) {
          setBenchSummary("Benchmark workbook not configured. Set BENCHMARK_WORKBOOK_PATH in backend .env to enable.");
        } else {
          setBenchSummary("Template mode loaded. Enter current values and click Run Check.");
        }
      } catch (e) {
        setBenchSummary(`Benchmark load failed: ${e.message}`);
      }
    }
  }, [brandKey, datePreset, metricsDate, campaignId, adId, buildQuery, populateScopeFilters]);

  // Always keep the ref pointing to the latest loadDashboard without it being a dep
  loadDashboardRef.current = loadDashboard;

  // Single mount effect — loads brands then dashboard once, then marks as mounted
  useEffect(() => {
    loadBrands().then(() => loadDashboardRef.current());
    const t = setTimeout(() => { hasMountedRef.current = true; }, 0);
    return () => {
      clearTimeout(t);
      hasMountedRef.current = false;
    };
  }, []);

  // Filter change effect — stable deps, uses ref so loadDashboard recreation never triggers this
  useEffect(() => {
    if (!hasMountedRef.current) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => loadDashboardRef.current(), 120);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [brandKey, datePreset, metricsDate, campaignId, adId]);

  const benchProps = {
    metrics: benchMetrics, setMetrics: setBenchMetrics,
    summary: benchSummary, setSummary: setBenchSummary,
    metricSourceStatus, setMetricSourceStatus,
  };

  return (
    <div className="flex h-screen bg-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar
          onRefresh={loadDashboard}
          loading={loading}
          onMenuToggle={() => setSidebarOpen((o) => !o)}
        />

        <main className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {USE_MOCK && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 text-amber-800 text-xs font-medium px-4 py-2 rounded-lg">
              <span>⚠</span>
              <span>Mock data active — real Meta API not connected. Set <code className="bg-amber-100 px-1 rounded">USE_MOCK = false</code> in <code className="bg-amber-100 px-1 rounded">src/api/mock/index.js</code> once your token is ready.</span>
            </div>
          )}
          {loading && <GlobalLoader text={loaderText} />}
          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              {error}
            </div>
          )}
          {syncLine && (
            <div className="text-xs text-muted-foreground bg-white border border-border rounded-lg px-4 py-2">
              {syncLine}
            </div>
          )}

          {activeSection === "dashboard" && (
            <div className="flex flex-col gap-5">
              <SummaryCards items={summaryCards} />
              <TopIssuesTable issues={issues} />
              <ProductTable products={products} />
              <VisualSnapshot issueBreakdown={issueBreakdown} productPerformance={products} />
              <BenchmarkSection {...benchProps} />
            </div>
          )}

          {activeSection === "campaigns" && <CampaignsTable insights={insights} loading={insightsLoading} />}
          {activeSection === "brands" && isBrandAdmin() && <BrandsSection onBrandsReload={loadBrands} />}
          {activeSection === "adminUsers" && isBrandAdmin() && <AdminUsersSection />}
          {activeSection === "dbStats" && isBrandAdmin() && <DbStatsSection />}

          {activeSection === "analysis" && (
            <div className="flex flex-col gap-5">
              <TopIssuesTable issues={issues} />
              <BenchmarkSection {...benchProps} />
              <AnalysisSection aiText={aiText} aiMeta={aiMeta} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
