import { createContext, useContext, useState, useCallback, useRef } from "react";
import { defaultMetricsDateStr } from "@/lib/format";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [brandKey, setBrandKey] = useState("default");
  const [brands, setBrands] = useState([]);
  const [datePreset, setDatePreset] = useState("last_30d");
  const [metricsDate, setMetricsDate] = useState(defaultMetricsDateStr());
  const [campaignId, setCampaignId] = useState("");
  const [adId, setAdId] = useState("");
  const [campaignOptions, setCampaignOptions] = useState([]); // [{id, name}]
  const [adOptions, setAdOptions] = useState([]);             // [{id, name}]
  const [activeSection, setActiveSection] = useState("dashboard");

  /** Mirrors the HTML buildQueryForSelectedScope exactly */
  const buildQuery = useCallback((extra = {}) => {
    const p = new URLSearchParams();
    p.set("brandKey", brandKey);
    if (datePreset === "custom_day") {
      p.set("metricsDate", metricsDate || defaultMetricsDateStr());
      p.set("datePreset", "last_30d");
    } else {
      p.set("datePreset", datePreset);
    }
    if (campaignId) p.set("campaignId", campaignId);
    if (adId) p.set("adId", adId);
    Object.entries(extra).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v) !== "") p.set(k, String(v));
    });
    return p.toString();
  }, [brandKey, datePreset, metricsDate, campaignId, adId]);

  /** Populate campaign/ad dropdowns from insights rows — mirrors populateScopeFilters */
  const populateScopeFilters = useCallback((insights) => {
    const campaigns = new Map();
    const ads = new Map();
    (insights || []).forEach((r) => {
      if (r.campaignId) campaigns.set(String(r.campaignId), String(r.campaignName || r.campaignId));
      if (r.adId) ads.set(String(r.adId), String(r.adName || r.adId));
    });
    setCampaignOptions(Array.from(campaigns.entries()).map(([id, name]) => ({ id, name })));
    setAdOptions(Array.from(ads.entries()).map(([id, name]) => ({ id, name })));
  }, []);

  return (
    <DashboardContext.Provider value={{
      brandKey, setBrandKey,
      brands, setBrands,
      datePreset, setDatePreset,
      metricsDate, setMetricsDate,
      campaignId, setCampaignId,
      adId, setAdId,
      campaignOptions, adOptions,
      populateScopeFilters,
      activeSection, setActiveSection,
      buildQuery,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  return useContext(DashboardContext);
}
