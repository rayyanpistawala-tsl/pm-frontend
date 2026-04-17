import { DataTable } from "@/components/shared/DataTable";
import { currency, pct } from "@/lib/format";
import { cn } from "@/lib/utils";

function FreqBadge({ value }) {
  const v = Number(value || 0);
  const cls = v >= 3.5 ? "bg-red-50 text-red-700 border-red-200"
    : v >= 2.5 ? "bg-amber-50 text-amber-700 border-amber-200"
    : "bg-green-50 text-green-700 border-green-200";
  return (
    <span className={cn("inline-block px-2 py-0.5 rounded-full text-xs font-medium border", cls)}>
      {v.toFixed(2)}
    </span>
  );
}

function CtrBadge({ value }) {
  const v = Number(value || 0);
  const cls = v < 0.5 ? "bg-red-50 text-red-700 border-red-200"
    : v < 1 ? "bg-amber-50 text-amber-700 border-amber-200"
    : "bg-green-50 text-green-700 border-green-200";
  return (
    <span className={cn("inline-block px-2 py-0.5 rounded-full text-xs font-medium border", cls)}>
      {pct(v)}
    </span>
  );
}

const COLUMNS = [
  {
    header: "Campaign", key: "campaignName",
    render: (r) => <div className="truncate font-medium text-xs max-w-[180px]" title={r.campaignName}>{r.campaignName}</div>,
  },
  {
    header: "Ad Set", key: "adSetName",
    render: (r) => <div className="truncate text-xs text-muted-foreground max-w-[140px]" title={r.adSetName}>{r.adSetName}</div>,
  },
  {
    header: "Ad", key: "adName",
    render: (r) => <div className="truncate text-xs max-w-[140px]" title={r.adName}>{r.adName}</div>,
  },
  {
    header: "Spend", key: "spend", align: "right",
    render: (r) => <span className="font-semibold">{currency(r.spend)}</span>,
  },
  {
    header: "Impr.", key: "impressions", align: "right",
    render: (r) => <span className="text-muted-foreground">{Number(r.impressions || 0).toLocaleString("en-IN")}</span>,
  },
  {
    header: "Clicks", key: "clicks", align: "right",
    render: (r) => <span className="text-muted-foreground">{Number(r.clicks || 0).toLocaleString("en-IN")}</span>,
  },
  {
    header: "CTR", key: "ctr", align: "right",
    render: (r) => <CtrBadge value={r.ctr} />,
  },
  {
    header: "CPC", key: "cpc", align: "right",
    render: (r) => currency(r.cpc),
  },
  {
    header: "Freq", key: "frequency", align: "right",
    render: (r) => <FreqBadge value={r.frequency} />,
  },
  {
    header: "Conv.", key: "conversions", align: "right",
    render: (r) => <span className="text-muted-foreground">{r.conversions}</span>,
  },
];

export function CampaignsTable({ insights = [], loading }) {
  return (
    <DataTable
      data={insights}
      columns={COLUMNS}
      searchKeys={["campaignName", "adSetName", "adName"]}
      defaultPageSize={10}
      title="Campaigns & Ads"
      subtitle="Insight rows for selected brand / date range."
      loading={loading}
      emptyMessage="No rows for selected filters / date range."
    />
  );
}
