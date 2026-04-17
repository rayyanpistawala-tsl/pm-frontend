import { formatMetricValue } from "@/lib/format";

export function SummaryCards({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
      {items.map((item, i) => (
        <div key={i} className="bg-white rounded-xl border border-border p-4 flex flex-col gap-1">
          <div className="text-xs text-muted-foreground">{item.metric}</div>
          <div className="text-2xl font-bold tracking-tight">{formatMetricValue(item.unit, item.value)}</div>
          <div className="text-xs text-muted-foreground leading-snug">{item.interpretation}</div>
          {item.hasSignal === false && (
            <div className="text-xs text-amber-600 mt-1">⚠ Missing input signal</div>
          )}
        </div>
      ))}
    </div>
  );
}
