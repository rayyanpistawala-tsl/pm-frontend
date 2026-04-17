import { BarChart } from "@/components/shared/BarChart";
import { currency } from "@/lib/format";

export function VisualSnapshot({ issueBreakdown = {}, productPerformance = [] }) {
  const issueItems = Object.entries(issueBreakdown)
    .map(([k, v]) => ({ label: k.replace(/_/g, " "), value: Number(v || 0) }))
    .slice(0, 8);

  const productItems = productPerformance
    .map((p) => ({ label: p.productName || "N/A", value: Number(p.spend || 0) }))
    .slice(0, 8);

  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <h3 className="font-semibold text-sm">Visual Performance Snapshot</h3>
      </div>
      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Issue mix</div>
          <BarChart items={issueItems} valueFormatter={(v) => String(Math.round(v))} />
        </div>
        <div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Top product spend</div>
          <BarChart items={productItems} valueFormatter={currency} />
        </div>
      </div>
    </div>
  );
}
