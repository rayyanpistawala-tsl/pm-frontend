export function BarChart({ items = [], valueFormatter = (v) => String(v) }) {
  if (!items.length) return <div className="text-muted-foreground text-sm">No data available.</div>;
  const max = Math.max(...items.map((i) => Number(i.value || 0)), 1);

  return (
    <div className="flex flex-col gap-2 mt-2">
      {items.map((item, idx) => {
        const v = Number(item.value || 0);
        const w = Math.max(2, Math.round((v / max) * 100));
        return (
          <div key={idx} className="grid gap-2 items-center" style={{ gridTemplateColumns: "120px 1fr 70px" }}>
            <div className="text-muted-foreground text-xs truncate">{item.label}</div>
            <div className="h-2.5 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300"
                style={{ width: `${w}%` }}
              />
            </div>
            <div className="text-muted-foreground text-xs text-right">{valueFormatter(v)}</div>
          </div>
        );
      })}
    </div>
  );
}
