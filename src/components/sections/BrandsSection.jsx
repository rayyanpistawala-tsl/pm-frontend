import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/api/client";
import { formatExpiry } from "@/lib/format";

export function BrandsSection({ onBrandsReload }) {
  const [brandKey, setBrandKey] = useState("");
  const [brandName, setBrandName] = useState("");
  const [adAccountId, setAdAccountId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [message, setMessage] = useState("");
  const [brands, setBrands] = useState([]);
  const [loadingBrands, setLoadingBrands] = useState(false);

  async function loadBrands(live = false) {
    setLoadingBrands(true);
    setMessage("Loading…");
    try {
      const data = await apiFetch(`/admin/brands${live ? "?live=1" : ""}`);
      setBrands(data.brands || []);
      setMessage(live ? "Live verify completed." : "Showing status from saved expiry.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setLoadingBrands(false);
    }
  }

  async function saveBrand() {
    if (!brandKey.trim()) { setMessage("Brand key is required."); return; }
    try {
      const payload = await apiFetch("/admin/brands", {
        method: "POST",
        body: JSON.stringify({ key: brandKey, name: brandName || brandKey, metaAdAccountId: adAccountId, metaAccessToken: accessToken }),
      });
      const warn = payload.tokenCheck?.error;
      setMessage(warn ? `Saved. Token warning: ${warn}` : "Saved successfully.");
      setAccessToken("");
      await loadBrands(false);
      onBrandsReload?.();
    } catch (e) {
      setMessage(e.message);
    }
  }

  const refreshToken = useCallback(async (key) => {
    setMessage(`Refreshing ${key}…`);
    try {
      await apiFetch(`/admin/brands/${encodeURIComponent(key)}/refresh-token`, { method: "POST", body: "{}" });
      setMessage(`Token refreshed for ${key}.`);
      await loadBrands(false);
    } catch (e) { setMessage(e.message); }
  }, []);

  const deleteBrand = useCallback(async (key) => {
    if (!window.confirm(`Delete brand "${key}"?`)) return;
    setMessage(`Deleting ${key}…`);
    try {
      const payload = await apiFetch(`/admin/brands/${encodeURIComponent(key)}`, { method: "DELETE" });
      setMessage(payload.message || `Deleted ${key}.`);
      await loadBrands(false);
      onBrandsReload?.();
    } catch (e) { setMessage(e.message); }
  }, []);

  const columns = [
    {
      header: "Brand", key: "name",
      render: (b) => (
        <div>
          <div className="font-medium text-sm">{b.name || b.key}</div>
          <div className="text-xs text-muted-foreground">
            {b.key}{b.isEnvDefined ? " · env" : ""}{b.isStoreDefined ? " · stored" : ""}
          </div>
        </div>
      ),
    },
    {
      header: "Ad Account", key: "metaAdAccountId",
      render: (b) => <span className="text-sm">{b.metaAdAccountId || "—"}</span>,
    },
    {
      header: "Token", key: "metaAccessTokenMasked",
      render: (b) => <span className="text-xs text-muted-foreground font-mono">{b.metaAccessTokenMasked || "—"}</span>,
    },
    {
      header: "Status", key: "tokenStatus",
      render: (b) => (
        <div className="flex flex-col gap-1">
          <StatusBadge status={b.tokenStatus} />
          {!b.autoRefreshEnabled && (
            <span className="text-[10px] text-muted-foreground">set META_APP_ID/SECRET</span>
          )}
        </div>
      ),
    },
    {
      header: "Expires", key: "metaTokenExpiresAt",
      render: (b) => <span className="text-xs text-muted-foreground">{formatExpiry(b.metaTokenExpiresAt)}</span>,
    },
    {
      header: "Actions", key: "key",
      render: (b) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => refreshToken(b.key)}>
            Refresh
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="h-7 text-xs"
            disabled={!b.canDelete}
            onClick={() => deleteBrand(b.key)}
          >
            {b.canDelete ? "Delete" : "Locked"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Add brand form */}
      <div className="bg-white rounded-xl border border-border p-5">
        <h3 className="font-semibold text-sm mb-1">Brands & Meta API Tokens</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Add a brand and its Marketing API user access token. Set <code className="bg-slate-100 px-1 rounded">META_APP_ID</code> and <code className="bg-slate-100 px-1 rounded">META_APP_SECRET</code> on the server so tokens are auto-refreshed.
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          <Input placeholder="brand_key" value={brandKey} onChange={(e) => setBrandKey(e.target.value)} className="w-36 h-8 text-sm" />
          <Input placeholder="Display name" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="w-44 h-8 text-sm" />
          <Input placeholder="Ad account id (no act_)" value={adAccountId} onChange={(e) => setAdAccountId(e.target.value)} className="w-52 h-8 text-sm" />
          <Input type="password" placeholder="Meta user access token" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} className="flex-1 min-w-[200px] h-8 text-sm" />
          <Button size="sm" onClick={saveBrand} className="h-8">Save brand</Button>
        </div>
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
        <div className="flex gap-2 mt-3">
          <Button size="sm" variant="outline" className="h-8" onClick={() => loadBrands(false)}>Reload list</Button>
          <Button size="sm" variant="outline" className="h-8" onClick={() => loadBrands(true)}>Verify with Meta</Button>
        </div>
      </div>

      {/* Brands table */}
      <DataTable
        data={brands}
        columns={columns}
        searchKeys={["key", "name", "metaAdAccountId", "tokenStatus"]}
        defaultPageSize={10}
        title="Brand List"
        subtitle="All configured brands and their token status."
        loading={loadingBrands}
        emptyMessage='Click "Reload list" to load brands.'
      />
    </div>
  );
}
