export type ListedCompany = {
  ticker: string;
  name: string;
  sector: string;
  country: string;
  exchange: "NASDAQ" | "NYSE";
  revenue: number;
  revenueGrowth: number;
  netMargin: number;
  operatingMargin: number;
  fcf: number;
  pe: number;
  eps: number;
  dividendYield: number;
  low52: number;
  high52: number;
  coverage: boolean;
  sp500: boolean;
  nasdaq100: boolean;
};

export const LISTED_COMPANIES: ListedCompany[] = [
  { ticker: "NVDA", name: "NVIDIA Corporation", sector: "Technology", country: "United States", exchange: "NASDAQ",revenue:1, revenueGrowth: 1.22e12, netMargin: 496.56, operatingMargin: 1.5,fcf: 1, pe: 42.1, eps: 11.79, dividendYield: 0.03, low52: 278.34, high52: 502.66, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "MSFT", name: "Microsoft Corporation", sector: "Technology", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 3.35e12, netMargin: 450.26, operatingMargin: 0.81, fcf: 1, pe: 35.4, eps: 12.72, dividendYield: 0.72, low52: 344.79, high52: 468.35, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "AAPL", name: "Apple Inc.", sector: "Technology", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 2.69e12, netMargin: 270.41, operatingMargin: 0.63, fcf: 1, pe: 32.8, eps: 8.24, dividendYield: 0.44, low52: 169.21, high52: 274.1, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "AMZN", name: "Amazon.com, Inc.", sector: "Consumer Discretionary", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 2.31e12, netMargin: 220.77, operatingMargin: -0.52, fcf: 1, pe: 38.6, eps: 5.72, dividendYield: 0, low52: 151.61, high52: 233.0, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "GOOGL", name: "Alphabet Inc.", sector: "Communication Services", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 2.14e12, netMargin: 172.08, operatingMargin: 1.37, fcf: 1, pe: 24.2, eps: 7.11, dividendYield: 0.31, low52: 140.53, high52: 191.75, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "META", name: "Meta Platforms, Inc.", sector: "Communication Services", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 867.68e9, netMargin: 341.76, operatingMargin: 1.37, fcf: 1, pe: 26.5, eps: 12.9, dividendYield: 0.32, low52: 479.8, high52: 638.4, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "TSLA", name: "Tesla, Inc.", sector: "Consumer Discretionary", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 770.38e9, netMargin: 242.68, operatingMargin: -1.09, fcf: 1, pe: 68.4, eps: 3.55, dividendYield: 0, low52: 167.41, high52: 488.54, coverage: false, sp500: true, nasdaq100: true },
  { ticker: "INTC", name: "Intel Corporation", sector: "Technology", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 226.88e9, netMargin: 53.1, operatingMargin: -0.95, fcf: 1, pe: 18.2, eps: 2.92, dividendYield: 1.4, low52: 18.51, high52: 54.22, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "NFLX", name: "Netflix, Inc.", sector: "Communication Services", country: "United States", exchange: "NASDAQ", revenue:1, revenueGrowth: 289.68e9, netMargin: 681.79, operatingMargin: 2.08, fcf: 1, pe: 44.7, eps: 15.26, dividendYield: 0, low52: 542.01, high52: 726.44, coverage: false, sp500: true, nasdaq100: true },
  { ticker: "COST", name: "Costco Wholesale Corporation", sector: "Consumer Staples", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 406.18e9, netMargin: 918.64, operatingMargin: 0.74, fcf: 1, pe: 54.1, eps: 16.98, dividendYield: 0.51, low52: 867.2, high52: 994.86, coverage: false, sp500: true, nasdaq100: true },
  { ticker: "JPM", name: "JPMorgan Chase & Co.", sector: "Financials", country: "United States", exchange: "NYSE",revenue:1,  revenueGrowth: 680e9, netMargin: 241.12, operatingMargin: 0.42, fcf: 1, pe: 12.4, eps: 19.45, dividendYield: 2.1, low52: 190.88, high52: 255.4, coverage: false, sp500: true, nasdaq100: false },
  { ticker: "JNJ", name: "Johnson & Johnson", sector: "Healthcare", country: "United States", exchange: "NYSE", revenue:1, revenueGrowth: 380e9, netMargin: 156.4, operatingMargin: -0.18, fcf: 1, pe: 16.8, eps: 9.31, dividendYield: 3.05, low52: 140.68, high52: 169.94, coverage: false, sp500: true, nasdaq100: false },
  { ticker: "AVGO", name: "Broadcom Inc.", sector: "Technology", country: "United States", exchange: "NASDAQ", revenue:1, revenueGrowth: 790e9, netMargin: 171.22, operatingMargin: 1.12, fcf: 1, pe: 36.9, eps: 4.64, dividendYield: 1.18, low52: 128.5, high52: 196.0, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "AMD", name: "Advanced Micro Devices, Inc.", sector: "Technology", country: "United States", exchange: "NASDAQ",revenue:1,  revenueGrowth: 220e9, netMargin: 142.55, operatingMargin: -0.66, fcf: 1, pe: 48.3, eps: 2.95, dividendYield: 0, low52: 96.4, high52: 187.28, coverage: true, sp500: true, nasdaq100: true },
  { ticker: "ASML", name: "ASML Holding N.V.", sector: "Technology", country: "Netherlands", exchange: "NASDAQ", revenue:1, revenueGrowth: 290e9, netMargin: 724.1, operatingMargin: 0.54, fcf: 1, pe: 39.6, eps: 18.29, dividendYield: 0.92, low52: 578.51, high52: 870.42, coverage: false, sp500: false, nasdaq100: true },
  { ticker: "SAP", name: "SAP SE", sector: "Technology", country: "Germany", exchange: "NYSE", revenue:1, revenueGrowth: 250e9, netMargin: 230.4, operatingMargin: 0.22, fcf: 1, pe: 41.2, eps: 5.59, dividendYield: 1.05, low52: 196.3, high52: 248.77, coverage: false, sp500: false, nasdaq100: false },
];

export type WatchItem = {
  ticker: string;
  name: string;
  price: number;
  changePct: number;
  changeAbs: number;
  marketCap: number;
  sector: string;
};

export const WATCHLIST_SEED: WatchItem[] = [
  { ticker: "NVDA", name: "NVIDIA Corporation", price: 496.56, changePct: 1.5, changeAbs: 7.34, marketCap: 1.23e12, sector: "Technology" },
  { ticker: "MSFT", name: "Microsoft Corporation", price: 450.26, changePct: 0.81, changeAbs: 3.61, marketCap: 3.35e12, sector: "Technology" },
  { ticker: "AMZN", name: "Amazon.com, Inc.", price: 242.17, changePct: -0.52, changeAbs: -1.15, marketCap: 2.31e12, sector: "Consumer Discretionary" },
  { ticker: "AAPL", name: "Apple Inc.", price: 418.36, changePct: 0.63, changeAbs: 1.69, marketCap: 4.17e12, sector: "Technology" },
  { ticker: "GOOGL", name: "Alphabet Inc.", price: 418.86, changePct: 1.2, changeAbs: 2.04, marketCap: 2.14e12, sector: "Communication Services" },
  { ticker: "META", name: "Meta Platforms, Inc.", price: 413.77, changePct: 1.37, changeAbs: 4.62, marketCap: 865.4e9, sector: "Technology" },
  { ticker: "TSLA", name: "Tesla, Inc.", price: 218.86, changePct: -1.09, changeAbs: -2.68, marketCap: 773.1e9, sector: "Consumer Discretionary" },
  { ticker: "INTC", name: "Intel Corporation", price: 218.88, changePct: -0.95, changeAbs: -0.51, marketCap: 226.8e9, sector: "Technology" },
];

export const WATCHLIST_CATALOG: WatchItem[] = [
  ...WATCHLIST_SEED,
  { ticker: "NFLX", name: "Netflix, Inc.", price: 681.79, changePct: 2.08, changeAbs: 13.88, marketCap: 289.68e9, sector: "Communication Services" },
  { ticker: "COST", name: "Costco Wholesale Corporation", price: 918.64, changePct: 0.74, changeAbs: 6.75, marketCap: 406.18e9, sector: "Consumer Staples" },
  { ticker: "AMD", name: "Advanced Micro Devices, Inc.", price: 142.55, changePct: -0.66, changeAbs: -0.95, marketCap: 220e9, sector: "Technology" },
];

export type Holding = {
  ticker: string;
  company: string;
  shares: number;
  avgCost: number;
  price: number;
};

export const PORTFOLIO_HOLDINGS: Holding[] = [
  { ticker: "NVDA", company: "NVIDIA Corporation", shares: 50, avgCost: 408.21, price: 496.56 },
  { ticker: "MSFT", company: "Microsoft Corporation", shares: 40, avgCost: 395.12, price: 450.56 },
  { ticker: "AAPL", company: "Apple Inc.", shares: 60, avgCost: 182.33, price: 270.41 },
  { ticker: "AMZN", company: "Amazon.com, Inc.", shares: 30, avgCost: 166.02, price: 220.77 },
  { ticker: "GOOGL", company: "Alphabet Inc.", shares: 45, avgCost: 138.76, price: 172.08 },
  { ticker: "META", company: "Meta Platforms, Inc.", shares: 20, avgCost: 474.11, price: 341.76 },
];

export const PORTFOLIO_CASH = 12640.3;
export const PORTFOLIO_BASELINE = 154320.75;

export const ALLOCATION = [
  { name: "Technology", value: 62.4, color: "#3B82F6" },
  { name: "Communication", value: 12.8, color: "#22D3EE" },
  { name: "Consumer Cyclical", value: 8.7, color: "#A78BFA" },
  { name: "Healthcare", value: 6.1, color: "#34D399" },
  { name: "Industrials", value: 4.6, color: "#FBBF24" },
  { name: "Cash", value: 8.2, color: "#94A3B8" },
];

export type SeriesPoint = { label: string; portfolio: number; benchmark: number };

export const PERFORMANCE_RANGES = ["1D", "1W", "1M", "3M", "YTD", "1Y", "ALL"] as const;

export const PERFORMANCE_SERIES: Record<(typeof PERFORMANCE_RANGES)[number], SeriesPoint[]> = {
  "1D": [
    { label: "09:30", portfolio: 0.12, benchmark: 0.08 },
    { label: "10:30", portfolio: 0.34, benchmark: 0.16 },
    { label: "11:30", portfolio: 0.22, benchmark: 0.28 },
    { label: "12:30", portfolio: 0.71, benchmark: 0.41 },
    { label: "13:30", portfolio: 0.96, benchmark: 0.52 },
    { label: "14:30", portfolio: 1.22, benchmark: 0.63 },
    { label: "15:30", portfolio: 1.48, benchmark: 0.74 },
  ],
  "1W": [
    { label: "Mon", portfolio: 0.4, benchmark: 0.2 },
    { label: "Tue", portfolio: 0.9, benchmark: 0.35 },
    { label: "Wed", portfolio: 0.7, benchmark: 0.55 },
    { label: "Thu", portfolio: 1.15, benchmark: 0.62 },
    { label: "Fri", portfolio: 1.48, benchmark: 0.81 },
  ],
  "1M": [
    { label: "W1", portfolio: 1.2, benchmark: 0.6 },
    { label: "W2", portfolio: 2.4, benchmark: 1.1 },
    { label: "W3", portfolio: 2.1, benchmark: 1.5 },
    { label: "W4", portfolio: 3.6, benchmark: 2.2 },
  ],
  "3M": [
    { label: "Sep", portfolio: 4.2, benchmark: 2.4 },
    { label: "Oct", portfolio: 7.8, benchmark: 4.6 },
    { label: "Nov", portfolio: 11.4, benchmark: 6.8 },
  ],
  YTD: [
    { label: "Jan", portfolio: 0.6, benchmark: 0.9 },
    { label: "Feb", portfolio: 2.1, benchmark: 2.2 },
    { label: "Mar", portfolio: 2.4, benchmark: 1.5 },
    { label: "Apr", portfolio: 6.8, benchmark: 3.4 },
    { label: "May", portfolio: 8.4, benchmark: 4.8 },
    { label: "Jun", portfolio: 11.6, benchmark: 6.4 },
    { label: "Jul", portfolio: 12.8, benchmark: 7.9 },
    { label: "Aug", portfolio: 14.9, benchmark: 8.6 },
    { label: "Sep", portfolio: 16.7, benchmark: 10.1 },
    { label: "Oct", portfolio: 17.8, benchmark: 11.3 },
    { label: "Nov", portfolio: 19.23, benchmark: 12.41 },
  ],
  "1Y": [
    { label: "Dec", portfolio: 1.1, benchmark: 0.8 },
    { label: "Feb", portfolio: 4.2, benchmark: 2.6 },
    { label: "Apr", portfolio: 7.5, benchmark: 4.1 },
    { label: "Jun", portfolio: 12.2, benchmark: 6.8 },
    { label: "Aug", portfolio: 15.4, benchmark: 8.9 },
    { label: "Nov", portfolio: 19.23, benchmark: 12.41 },
  ],
  ALL: [
    { label: "2022", portfolio: -8.4, benchmark: -6.2 },
    { label: "2023", portfolio: 6.2, benchmark: 4.1 },
    { label: "2024", portfolio: 14.8, benchmark: 9.6 },
    { label: "2025", portfolio: 18.1, benchmark: 11.2 },
    { label: "2026", portfolio: 19.23, benchmark: 12.41 },
  ],
};

export const YTD_SPARK = [8, 12, 11, 16, 18, 17, 22, 26, 24, 31, 34, 38];
export const DAY_SPARK = [2, 4, 3, 6, 5, 8, 9, 7, 11, 13];

export type ResearchDoc = {
  id: string;
  ticker: string;
  company: string;
  type: "Earnings" | "Analyst Report" | "SEC Filing" | "News";
  date: string;
  sentiment: "Bullish" | "Neutral" | "Bearish";
  title: string;
  summary: string;
  featured?: boolean;
};

export const RESEARCH_DOCS: ResearchDoc[] = [
  { id: "nvda-earn", ticker: "NVDA", company: "NVIDIA Corporation", type: "Earnings", date: "Nov 17, 2026", sentiment: "Bullish", title: "NVIDIA Q3 FY2026: Revenue +45% YoY, AI demand remains strong", summary: "Strong data center growth and raised guidance reinforce AI momentum into next quarter.", featured: true },
  { id: "msft-ar", ticker: "MSFT", company: "Microsoft Corporation", type: "Analyst Report", date: "Nov 16, 2026", sentiment: "Neutral", title: "Microsoft: Azure growth solid, margin expansion in focus", summary: "Analysts see continued cloud strength, with headwinds from higher infrastructure spend.", featured: true },
  { id: "intc-sec", ticker: "INTC", company: "Intel Corporation", type: "SEC Filing", date: "Nov 15, 2026", sentiment: "Bullish", title: "Intel 10-Q: Operating margin improves, cost actions on track", summary: "The latest 10-Q shows improved profitability and progress on the company's cost plan.", featured: true },
  { id: "amzn-sec", ticker: "AMZN", company: "Amazon.com, Inc.", type: "SEC Filing", date: "Nov 15, 2026", sentiment: "Bullish", title: "Amazon 10-Q: AWS growth offsets retail margin pressure", summary: "Cloud backlog expanded while retail operating income stayed roughly flat.", featured: false },
  { id: "aapl-earn", ticker: "AAPL", company: "Apple Inc.", type: "Earnings", date: "Nov 14, 2026", sentiment: "Bullish", title: "Apple earnings: services mix lifts gross margin", summary: "Services revenue outgrew products and supported a higher full-year margin outlook.", featured: false },
  { id: "googl-news", ticker: "GOOGL", company: "Alphabet Inc.", type: "News", date: "Nov 13, 2026", sentiment: "Neutral", title: "Alphabet outlines capex plan for AI infrastructure", summary: "Management reiterated cloud demand while guiding to another year of elevated capex.", featured: false },
  { id: "meta-news", ticker: "META", company: "Meta Platforms, Inc.", type: "News", date: "Nov 12, 2026", sentiment: "Bullish", title: "Meta advertising prices rise for a fifth quarter", summary: "Impression growth slowed, but pricing and engagement remained firm.", featured: false },
  { id: "tsla-ar", ticker: "TSLA", company: "Tesla, Inc.", type: "Analyst Report", date: "Nov 11, 2026", sentiment: "Bearish", title: "Tesla: delivery mix shifts toward lower-priced trims", summary: "Margin estimates were trimmed on a richer share of lower-ASP vehicles.", featured: false },
];

export const SAVED_RESEARCH = [
  { id: "s1", ticker: "NVDA", title: "NVDA – Q3 Earnings Deep Dive", note: "Notes on cloud momentum and key takeaways.", saved: "Saved Nov 17, 2026" },
  { id: "s2", ticker: "MSFT", title: "MSFT – Azure Growth Outlook", note: "Notes on cloud momentum and margins.", saved: "Saved Nov 16, 2026" },
  { id: "s3", ticker: "INTC", title: "INTC – 10-Q Review", note: "Operating margin and cost actions.", saved: "Saved Nov 15, 2026" },
  { id: "s4", ticker: "AAPL", title: "AAPL – Analyst Perspectives", note: "Summary of recent analyst upgrades.", saved: "Saved Nov 12, 2026" },
];

export const COMPANY_EVENTS = [
  { id: "e1", title: "NVDA – New earnings report available", time: "2 hours ago", kind: "earnings" as const },
  { id: "e2", title: "NVIDIA unveils next-gen AI platform at developers...", time: "5 hours ago", kind: "product" as const },
  { id: "e3", title: "Analysts raise price target to $620 after strong Q3", time: "1 day ago", kind: "note" as const },
];

export const PRICE_RANGES = ["1D", "1W", "1M", "3M", "YTD", "1Y", "5Y"] as const;

export function priceSeries(range: (typeof PRICE_RANGES)[number], price: number, changePct: number) {
  const labels: Record<(typeof PRICE_RANGES)[number], string[]> = {
    "1D": ["10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"],
    "1W": ["Mon", "Tue", "Wed", "Thu", "Fri"],
    "1M": ["W1", "W2", "W3", "W4"],
    "3M": ["Sep", "Oct", "Nov"],
    YTD: ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
    "1Y": ["Dec", "Feb", "Apr", "Jun", "Aug", "Nov"],
    "5Y": ["2022", "2023", "2024", "2025", "2026"],
  };
  const axis = labels[range];
  const endMove = range === "1D" ? changePct : changePct * (range === "5Y" ? 8 : 4);
  const start = price / (1 + endMove / 100);
  return axis.map((label, index) => {
    const t = index / Math.max(axis.length - 1, 1);
    const wobble = Math.sin(index * 1.4) * Math.abs(price - start) * 0.18;
    return { label, price: Number((start + (price - start) * t + wobble).toFixed(2)) };
  });
}
