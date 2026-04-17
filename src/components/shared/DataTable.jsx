import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DataTable({
  data = [],
  columns = [],
  searchKeys = [],
  defaultPageSize = 10,
  title,
  subtitle,
  loading = false,
  emptyMessage = "No data available.",
}) {
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      searchKeys.some((key) => String(row[key] || "").toLowerCase().includes(q))
    );
  }, [data, search, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedData = filtered.slice(startIdx, startIdx + pageSize);

  // Reset page on search or page size change
  useMemo(() => setCurrentPage(1), [search, pageSize]);

  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden">

      {/* ── Header: title + search ── */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            {title && <h3 className="font-semibold text-sm">{title}</h3>}
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          <span className="text-xs text-muted-foreground bg-slate-100 px-2.5 py-1 rounded-full shrink-0 tabular-nums">
            {filtered.length} {filtered.length === 1 ? "row" : "rows"}
          </span>
        </div>

        {/* Search bar only in header */}
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-9 text-sm"
          />
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500 bg-slate-50 border-b border-border w-10">
                #
              </th>
              {columns.map((col, i) => (
                <th
                  key={i}
                  className={cn(
                    "px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 bg-slate-50 border-b border-border whitespace-nowrap",
                    col.align === "right" ? "text-right" : "text-left"
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="text-center text-muted-foreground py-10 text-sm">
                  Loading…
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="text-center text-muted-foreground py-10 text-sm">
                  {search ? `No results for "${search}".` : emptyMessage}
                </td>
              </tr>
            ) : paginatedData.map((row, idx) => (
              <tr
                key={idx}
                className={cn(
                  "hover:bg-slate-50 transition-colors",
                  idx % 2 === 1 && "bg-slate-50/40"
                )}
              >
                <td className="px-3 py-2.5 text-xs text-muted-foreground text-center border-b border-slate-100 w-10">
                  {startIdx + idx + 1}
                </td>
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className={cn(
                      "px-3 py-2.5 text-sm border-b border-slate-100 align-middle",
                      col.align === "right" && "text-right tabular-nums",
                      col.className
                    )}
                  >
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Footer: rows-per-page + pagination ── */}
      <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-4 flex-wrap">
        {/* Left: rows per page */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Rows per page</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-7 border border-border rounded-lg px-2 text-xs bg-white cursor-pointer focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="text-xs text-muted-foreground">
            — showing {filtered.length === 0 ? 0 : startIdx + 1}–{Math.min(startIdx + pageSize, filtered.length)} of {filtered.length}
          </span>
        </div>

        {/* Right: page navigation */}
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentPage(1)}
            disabled={safePage === 1}
            className="h-7 px-2 text-xs"
          >
            «
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="h-7 w-7 p-0"
          >
            <ChevronLeft size={13} />
          </Button>

          {/* Page number pills */}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
            .reduce((acc, p, i, arr) => {
              if (i > 0 && p - arr[i - 1] > 1) acc.push("...");
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === "..." ? (
                <span key={`ellipsis-${i}`} className="px-1 text-xs text-muted-foreground">…</span>
              ) : (
                <Button
                  key={p}
                  size="sm"
                  variant={p === safePage ? "default" : "outline"}
                  onClick={() => setCurrentPage(p)}
                  className={cn("h-7 w-7 p-0 text-xs", p === safePage && "bg-cyan-500 border-cyan-500 hover:bg-cyan-600")}
                >
                  {p}
                </Button>
              )
            )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="h-7 w-7 p-0"
          >
            <ChevronRight size={13} />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentPage(totalPages)}
            disabled={safePage === totalPages}
            className="h-7 px-2 text-xs"
          >
            »
          </Button>
        </div>
      </div>
    </div>
  );
}
