import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/api/client";
import { useDashboard } from "@/context/DashboardContext";

export function DbStatsSection() {
  const { brandKey } = useDashboard();
  const [rows, setRows] = useState([]);
  const [snapshot, setSnapshot] = useState("");
  const [status, setStatus] = useState("Click Refresh to load.");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    setStatus("Loading DB stats...");
    try {
      const payload = await apiFetch(`/admin/meta-db-stats?brandKey=${encodeURIComponent(brandKey)}`);
      if (!payload.enabled) {
        setStatus("DB disabled: DATABASE_URL not configured.");
        setRows([["Status", "Disabled"]]);
        setSnapshot("");
        return;
      }
      const c = payload.counts || {};
      const sync = Array.isArray(payload.syncState) ? payload.syncState[0] : null;
      setRows([
        ["Brand", payload.brandKey || "all"],
        ["Campaign rows", c.campaigns ?? 0],
        ["Ad Set rows", c.adsets ?? 0],
        ["Ad rows", c.ads ?? 0],
        ["Insight snapshot rows", c.insightSnapshots ?? 0],
        ["Last structure sync", sync?.last_structure_sync_at || "N/A"],
        ["Last insights sync", sync?.last_insights_sync_at || "N/A"],
        ["Last pulled rows", sync?.last_insight_rows_pulled ?? "N/A"],
        ["Last sync error", sync?.last_error || "none"],
      ]);
      setStatus("DB stats loaded.");
      setSnapshot(
        payload.latestSnapshot
          ? `Latest snapshot sample\n${JSON.stringify(payload.latestSnapshot, null, 2)}`
          : "No snapshots yet."
      );
    } catch (e) {
      setStatus(`Error: ${e.message}`);
      setRows([["Error", e.message]]);
      setSnapshot("This is an API error. If DB is enabled, check server logs for stack trace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Meta DB Sync Stats (Admin)</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={load} disabled={loading}>
            {loading ? "Loading…" : "Refresh DB stats"}
          </Button>
          <span className="text-muted-foreground text-sm">{status}</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Metric</TableHead>
              <TableHead>Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="text-muted-foreground text-center">No data yet.</TableCell>
              </TableRow>
            ) : rows.map(([k, v], i) => (
              <TableRow key={i}>
                <TableCell>{k}</TableCell>
                <TableCell>{String(v)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {snapshot && (
          <pre className="whitespace-pre-wrap text-xs bg-slate-50 border border-border rounded-lg p-3 max-h-60 overflow-auto">
            {snapshot}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
