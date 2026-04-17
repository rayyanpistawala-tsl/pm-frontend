import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

const SEVERITY = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-blue-50 text-blue-700 border-blue-200",
  info: "bg-slate-100 text-slate-600 border-slate-200",
};

const SCOPE = {
  campaign: "bg-purple-50 text-purple-700 border-purple-200",
  adset: "bg-cyan-50 text-cyan-700 border-cyan-200",
  ad: "bg-slate-100 text-slate-600 border-slate-200",
};

function Pill({ label, map }) {
  const cls = map[String(label || "").toLowerCase()] || "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span className={cn("inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap", cls)}>
      {label}
    </span>
  );
}

const COLUMNS = [
  {
    header: "Issue", key: "title",
    render: (r) => <span className="font-medium text-xs">{String(r.title || "").replace(/_/g, " ")}</span>,
  },
  {
    header: "Severity", key: "severity",
    render: (r) => <Pill label={r.severity || "info"} map={SEVERITY} />,
  },
  {
    header: "Scope", key: "scope",
    render: (r) => <Pill label={(r.scope || "ad").toLowerCase()} map={SCOPE} />,
  },
  {
    header: "Stage", key: "funnelStage",
    render: (r) => <span className="text-xs text-muted-foreground whitespace-nowrap">{r.funnelStage || "UNKNOWN"}</span>,
  },
  {
    header: "Campaign", key: "campaignName",
    render: (r) => <div className="truncate text-xs max-w-[160px]" title={r.campaignName}>{r.campaignName}</div>,
  },
  {
    header: "Ad Set", key: "adSetName",
    render: (r) => <div className="truncate text-xs text-muted-foreground max-w-[130px]" title={r.adSetName}>{r.adSetName}</div>,
  },
  {
    header: "Ad", key: "adName",
    render: (r) => <div className="truncate text-xs text-muted-foreground max-w-[130px]" title={r.adName}>{r.adName}</div>,
  },
  {
    header: "Insight", key: "insight",
    className: "max-w-[200px]",
    render: (r) => <p className="text-xs text-slate-600 leading-relaxed">{r.insight}</p>,
  },
  {
    header: "Recommendation", key: "recommendation",
    className: "max-w-[200px]",
    render: (r) => <p className="text-xs text-slate-700 leading-relaxed">{r.recommendation}</p>,
  },
];

export function TopIssuesTable({ issues = [] }) {
  return (
    <DataTable
      data={issues}
      columns={COLUMNS}
      searchKeys={["title", "campaignName", "adSetName", "adName", "insight"]}
      defaultPageSize={10}
      title="Top Issues"
      subtitle="Automated diagnostics — sorted by severity."
      emptyMessage="No issues found."
    />
  );
}
