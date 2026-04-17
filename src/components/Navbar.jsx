import { Menu, RefreshCw, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useDashboard } from "@/context/DashboardContext";

function FilterSelect({ value, onChange, disabled, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="appearance-none h-8 border border-border rounded-lg pl-3 pr-7 text-sm bg-white disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 w-full"
      >
        {children}
      </select>
      <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
    </div>
  );
}

export function Navbar({ onRefresh, loading, onMenuToggle }) {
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
    <header className="sticky top-0 z-40 w-full bg-white border-b border-border">
      <div className="flex items-center gap-3 px-4 h-13 min-h-[52px]">

        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 transition-colors shrink-0"
          aria-label="Toggle menu"
        >
          <Menu size={18} />
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-border hidden lg:block shrink-0" />

        {/* Filters row */}
        <div className="flex items-center gap-2 flex-1 overflow-x-auto min-w-0 py-2">

          <span className="text-xs text-muted-foreground shrink-0 hidden md:block">Brand</span>
          <FilterSelect
            value={brandKey}
            onChange={(e) => setBrandKey(e.target.value)}
            disabled={loading}
            className="w-28 shrink-0"
          >
            {brands.map((b) => (
              <option key={b.key} value={b.key}>{b.name || b.key}</option>
            ))}
          </FilterSelect>

          <FilterSelect
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value)}
            disabled={loading}
            className="w-36 shrink-0"
          >
            <option value="last_7d">Last 7 days</option>
            <option value="last_30d">Last 30 days</option>
            <option value="last_90d">Last 90 days</option>
            <option value="this_month">This month</option>
            <option value="last_month">Last month</option>
            <option value="custom_day">Single day</option>
            <option value="maximum">Maximum</option>
          </FilterSelect>

          {datePreset === "custom_day" && (
            <Input
              type="date"
              value={metricsDate}
              onChange={(e) => setMetricsDate(e.target.value)}
              className="h-8 w-36 text-sm shrink-0"
            />
          )}

          <FilterSelect
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            disabled={loading}
            className="w-40 shrink-0 hidden md:block"
          >
            <option value="">All campaigns</option>
            {campaignOptions.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </FilterSelect>

          <FilterSelect
            value={adId}
            onChange={(e) => setAdId(e.target.value)}
            disabled={loading}
            className="w-36 shrink-0 hidden md:block"
          >
            <option value="">All ads</option>
            {adOptions.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </FilterSelect>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 shrink-0">
          <Button onClick={onRefresh} disabled={loading} size="sm" className="h-8 gap-1.5 shrink-0">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline text-xs">{loading ? "Loading…" : "Refresh"}</span>
          </Button>

          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-border">
            <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 uppercase shrink-0">
              {user?.username?.[0] || "U"}
            </div>
            <div className="hidden lg:block">
              <div className="text-xs font-semibold leading-tight">{user?.username}</div>
              <div className="text-[10px] text-muted-foreground capitalize">{user?.role}</div>
            </div>
          </div>

          <button
            onClick={logout}
            className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors text-muted-foreground"
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}
