export const MOCK_BRANDS = {
  defaultBrandKey: "default",
  brands: [
    { key: "default", name: "Starter Labs", hasMetaConfigured: true, hasMetaTokenConfigured: true },
    { key: "bombased", name: "Bombased", hasMetaConfigured: true, hasMetaTokenConfigured: true },
  ],
};

export const MOCK_REPORT = {
  brandKey: "default",
  summary: {
    spend: 184320.50,
    clicks: 9241,
    impressions: 1482300,
    conversions: 312,
    ctr: 0.62,
    cpc: 19.94,
    totalRecords: 38,
    totalIssues: 7,
    metaSync: { enabled: false },
  },
  report: {
    executiveSummary: [
      { metric: "Total Spend", value: 184320.50, unit: "currency", interpretation: "Budget invested in selected date range." },
      { metric: "CTR", value: 0.62, unit: "percent", interpretation: "Below 1% — creative fatigue likely." },
      { metric: "CPC", value: 19.94, unit: "currency", interpretation: "Cost per click is high vs benchmark." },
      { metric: "Issues Detected", value: 7, unit: "count", interpretation: "Automated diagnostics found 7 risks." },
      { metric: "Impressions", value: 1482300, unit: "count", interpretation: "Total impressions served." },
      { metric: "Clicks", value: 9241, unit: "count", interpretation: "Total clicks captured." },
      { metric: "Conversions", value: 312, unit: "count", interpretation: "Tracked conversion actions." },
      { metric: "CPM", value: 124.35, unit: "currency", interpretation: "Cost per 1000 impressions." },
      { metric: "Hook Rate (3s View)", value: 28.4, unit: "percent", interpretation: "Pre-click thumb-stop strength.", hasSignal: true },
      { metric: "Frequency", value: 3.2, unit: "number", interpretation: "Audience fatigue risk — above 2.5.", hasSignal: true },
      { metric: "Outbound CTR", value: 0.58, unit: "percent", interpretation: "Pre-click traffic quality.", hasSignal: true },
      { metric: "ROAS", value: 2.1, unit: "number", interpretation: "Below 3x target.", hasSignal: true },
    ],
    topIssues: [
      {
        title: "high_frequency",
        severity: "high",
        scope: "adset",
        funnelStage: "AWARENESS",
        campaignName: "TSL | Cold | Polo Shirts | IN",
        adSetName: "Men 25-45 Mumbai",
        adName: "—",
        insight: "Frequency 3.8 — audience is oversaturated.",
        recommendation: "Expand audience or rotate creatives immediately.",
      },
      {
        title: "high_cpc",
        severity: "high",
        scope: "ad",
        funnelStage: "CONSIDERATION",
        campaignName: "TSL | Retargeting | Website Visitors",
        adSetName: "7-day visitors",
        adName: "Polo Shirt - Blue - Static",
        insight: "CPC ₹38.20 — 2x above account average.",
        recommendation: "Pause this ad and test new creative angle.",
      },
      {
        title: "low_ctr",
        severity: "medium",
        scope: "ad",
        funnelStage: "AWARENESS",
        campaignName: "TSL | Cold | Polo Shirts | IN",
        adSetName: "Men 25-45 Delhi",
        adName: "Polo Shirt - Red - Video",
        insight: "CTR 0.31% — well below 1% benchmark.",
        recommendation: "Test hook variation in first 3 seconds.",
      },
      {
        title: "creative_fatigue",
        severity: "medium",
        scope: "ad",
        funnelStage: "AWARENESS",
        campaignName: "TSL | Cold | Polo Shirts | IN",
        adSetName: "Men 25-45 Bangalore",
        adName: "Polo Shirt - White - Carousel",
        insight: "CTR dropped 40% over last 7 days.",
        recommendation: "Refresh creative — introduce new visual or copy.",
      },
      {
        title: "budget_waste",
        severity: "medium",
        scope: "campaign",
        funnelStage: "CONVERSION",
        campaignName: "TSL | Conversion | Add to Cart",
        adSetName: "Broad India",
        adName: "—",
        insight: "₹22,400 spent with 0 conversions in last 7 days.",
        recommendation: "Pause campaign and review landing page.",
      },
    ],
    productPerformance: [
      { productName: "Polo Shirts", spend: 84200, ctr: 0.71, cpc: 18.20, conversions: 148 },
      { productName: "Chinos", spend: 42100, ctr: 0.55, cpc: 22.40, conversions: 87 },
      { productName: "Casual Shirts", spend: 31800, ctr: 0.48, cpc: 26.10, conversions: 52 },
      { productName: "Joggers", spend: 18400, ctr: 0.82, cpc: 14.30, conversions: 25 },
      { productName: "T-Shirts", spend: 7820, ctr: 0.91, cpc: 11.80, conversions: 0 },
    ],
    issueBreakdown: {
      high_frequency: 3,
      high_cpc: 2,
      low_ctr: 4,
      creative_fatigue: 2,
      budget_waste: 1,
    },
    benchmark: null,
  },
};

export const MOCK_INSIGHTS = {
  brandKey: "default",
  insights: [
    { campaignId: "c1", campaignName: "TSL | Cold | Polo Shirts | IN", adSetId: "as1", adSetName: "Men 25-45 Mumbai", adId: "a1", adName: "Polo Shirt - Blue - Static", spend: 28400, impressions: 412000, clicks: 2140, ctr: 0.52, cpc: 13.27, frequency: 3.8, conversions: 62 },
    { campaignId: "c1", campaignName: "TSL | Cold | Polo Shirts | IN", adSetId: "as2", adSetName: "Men 25-45 Delhi", adId: "a2", adName: "Polo Shirt - Red - Video", spend: 22100, impressions: 318000, clicks: 987, ctr: 0.31, cpc: 22.39, frequency: 2.9, conversions: 31 },
    { campaignId: "c1", campaignName: "TSL | Cold | Polo Shirts | IN", adSetId: "as3", adSetName: "Men 25-45 Bangalore", adId: "a3", adName: "Polo Shirt - White - Carousel", spend: 18200, impressions: 241000, clicks: 1420, ctr: 0.59, cpc: 12.82, frequency: 2.1, conversions: 28 },
    { campaignId: "c2", campaignName: "TSL | Retargeting | Website Visitors", adSetId: "as4", adSetName: "7-day visitors", adId: "a4", adName: "Polo Shirt - Blue - Static", spend: 15800, impressions: 98000, clicks: 413, ctr: 0.42, cpc: 38.26, frequency: 4.2, conversions: 44 },
    { campaignId: "c2", campaignName: "TSL | Retargeting | Website Visitors", adSetId: "as5", adSetName: "30-day visitors", adId: "a5", adName: "Chinos - Beige - Static", spend: 12400, impressions: 142000, clicks: 892, ctr: 0.63, cpc: 13.90, frequency: 3.1, conversions: 38 },
    { campaignId: "c3", campaignName: "TSL | Conversion | Add to Cart", adSetId: "as6", adSetName: "Broad India", adId: "a6", adName: "Joggers - Black - Video", spend: 22400, impressions: 187000, clicks: 1840, ctr: 0.98, cpc: 12.17, frequency: 1.8, conversions: 0 },
    { campaignId: "c4", campaignName: "TSL | Cold | Chinos | IN", adSetId: "as7", adSetName: "Men 28-50 Pan India", adId: "a7", adName: "Chinos - Navy - Carousel", spend: 31200, impressions: 284000, clicks: 1549, ctr: 0.55, cpc: 20.14, frequency: 2.4, conversions: 69 },
  ],
};

export const MOCK_AI_TEXT = `AI STRATEGIC ANALYSIS
Brand: Starter Labs
Focus: Spend ₹1,84,320.50, CTR 0.62%, CPC ₹19.94

Key Findings
Your cold traffic campaigns are showing clear creative fatigue with frequency above 3.5 on 2 ad sets. CTR has dropped 40% week-over-week on the Polo Shirts carousel. Retargeting is delivering conversions but CPC is 2x the account average.

Root Causes
1. Audience saturation in Mumbai and Delhi cold audiences — frequency 3.8 and 2.9 respectively.
2. Static creatives running for 21+ days without rotation.
3. Conversion campaign (Add to Cart) spending ₹22,400 with zero conversions — likely a landing page or pixel issue.

Action Plan
1. Immediately pause the high-frequency ad sets and introduce 2-3 new creative angles.
2. Expand cold audiences by 20% — add interest layers or lookalike 3-5%.
3. Audit the Add to Cart campaign landing page and verify pixel is firing correctly.
4. Reduce retargeting CPC by tightening audience to 7-day visitors only.

Quick Wins
- Duplicate best-performing ad (Joggers - Black - Video, CTR 0.98%) into cold campaigns.
- Set frequency cap of 2.5 on all cold ad sets.
- Test UGC-style creative for Polo Shirts — current static is fatigued.`;
