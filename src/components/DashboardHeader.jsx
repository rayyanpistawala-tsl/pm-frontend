import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useDashboard } from "@/context/DashboardContext";

export function DashboardHeader({ onRefresh, loading }) {
  const { user, logout } = useAuth();
  const {
    brandKey, setBrandKey, brands,
    datePreset, setDatePreset,
    metricsDate, setMetricsDate,
    campaignId, setCampaignId,
    adId, setAdId,
    campaignOptions, adOptions,
  } = useDashboard();

  return (
    <div className="bg-white border border-border rounded-xl p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold leading-tight">Founder Ads Intelligence Dashboard</h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            Logged in as <strong>{user?.username}</strong> ({user?.role})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Brand */}
          <label className="text-muted-foreground text-sm">Brand</label>
          <select
            value={brandKey}
            onChange={(e) => setBrandKey(e.target.value)}
            disabled={loading}
            className="border border-border rounded-lg px-3 py-2 text-sm bg-white min-h-[38px] disabled:opacity-50"
          >
            {brands.map((b) => (
              <option key={b.key} value={b.key}>{b.name || b.key}</option>
            ))}
          </select>

          {/* Date preset */}
          <select
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value)}
            disabled={loading}
            className="border border-border rounded-lg px-3 py-2 text-sm bg-white min-h-[38px] disabled:opacity-50"
          >
            <option value="last_7d">Last 7 days</option>
            <option value="last_30d">Last 30 days</option>
            <option value="last_90d">Last 90 days</option>
            <option value="this_month">This month</option>
            <option value="last_month">Last month</option>
            <option value="custom_day">Single day</option>
            <option value="maximum">Maximum</option>
          </select>

          {/* Single day picker */}
          {datePreset === "custom_day" && (
            <span className="flex items-center gap-1.5">
              <label className="text-muted-foreground text-sm">Day</label>
              <Input
                type="date"
                value={metricsDate}
                onChange={(e) => setMetricsDate(e.target.value)}
                className="w-40 h-9"
              />
            </span>
          )}

          {/* Campaign filter */}
          <select
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            disabled={loading}
            className="border border-border rounded-lg px-3 py-2 text-sm bg-white min-h-[38px] disabled:opacity-50"
          >
            <option value="">All campaigns</option>
            {campaignOptions.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {/* Ad filter */}
          <select
            value={adId}
            onChange={(e) => setAdId(e.target.value)}
            disabled={loading}
            className="border border-border rounded-lg px-3 py-2 text-sm bg-white min-h-[38px] disabled:opacity-50"
          >
            <option value="">All ads</option>
            {adOptions.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>

          <Button onClick={onRefresh} disabled={loading} size="sm">
            {loading ? "Loading…" : "Refresh"}
          </Button>
          <Button onClick={logout} variant="outline" size="sm">Logout</Button>
        </div>
      </div>
    </div>
  );
}
