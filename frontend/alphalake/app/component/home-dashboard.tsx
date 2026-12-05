"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  ExternalLink,
  Info,
  Layers3,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import MiniChart from "@/component/charts/mini-chart";
import PerformanceChart from "@/component/charts/performance-chart";
import CompanyMark from "@/component/ui/company-mark";
import { Panel, RangePills } from "@/component/ui/controls";
import {
  PERFORMANCE_RANGES,
  PERFORMANCE_SERIES,
  WATCHLIST_SEED,
  YTD_SPARK,
} from "@/data/placeholder";

// The Home dashboard currently uses illustrative data, like the existing
// Portfolio and Watchlist pages. Do not present these as live market quotes.
const HOME_METRICS = [
  { label: "Tracked Companies", value: "8", detail: "+2 vs. last week", icon: BarChart3 },
  { label: "Watchlist Value", value: "$3.43M", detail: "+6.8% (YTD)", icon: Layers3 },
  { label: "Portfolio Value", value: "€154,320.75", detail: "+19.23% (YTD)", icon: Layers3 },
  { label: "Total Return", value: "+19.23%", detail: "YTD", icon: TrendingUp },
];

type MarketRegion = "US" | "EU" | "Global";
type MarketRow = { name: string; symbol: string; value: string; change: number; trend: number[] };
const MARKET_DATA: Record<MarketRegion, MarketRow[]> = {
  US: [
    { name: "S&P 500", symbol: "SPX", value: "6,895.42", change: 0.78, trend: [11,14,13,16,15,18,17,21,24,23,26] },
    { name: "Nasdaq 100", symbol: "NDX", value: "26,315.82", change: 1.24, trend: [8,12,10,14,13,17,15,20,19,23,25] },
    { name: "Dow Jones", symbol: "DJI", value: "48,902.37", change: 0.42, trend: [8,10,10,12,13,12,14,16,15,17,19] },
    { name: "Russell 2000", symbol: "RUT", value: "2,025.18", change: -0.18, trend: [19,17,20,18,16,17,15,16,13,14,12] },
  ],
  EU: [
    { name: "STOXX Europe 600", symbol: "SXXP", value: "572.30", change: 0.36, trend: [10,11,10,13,15,14,15,17,16,19,20] },
    { name: "DAX", symbol: "DAX", value: "24,180.10", change: 0.62, trend: [11,10,13,14,16,15,18,19,18,22,23] },
    { name: "CAC 40", symbol: "PX1", value: "8,104.20", change: 0.27, trend: [8,9,11,10,12,12,14,14,13,15,17] },
    { name: "FTSE 100", symbol: "UKX", value: "9,422.10", change: -0.14, trend: [19,18,17,18,16,16,17,15,14,16,13] },
  ],
  Global: [
    { name: "MSCI World", symbol: "WORLD", value: "4,278.60", change: 0.61, trend: [9,11,13,12,15,18,17,20,20,22,24] },
    { name: "S&P 500", symbol: "SPX", value: "6,895.42", change: 0.78, trend: [11,14,13,16,15,18,17,21,24,23,26] },
    { name: "STOXX Europe 600", symbol: "SXXP", value: "572.30", change: 0.36, trend: [10,11,10,13,15,14,15,17,16,19,20] },
    { name: "Nikkei 225", symbol: "N225", value: "51,210.40", change: -0.22, trend: [20,19,20,18,17,17,16,18,15,14,13] },
  ],
};

const DEVELOPMENT_ITEMS = [
  { ticker: "NVDA", title: "New earnings report available", description: "Revenue growth and data-center demand", age: "2 hours ago" },
  { ticker: "MSFT", title: "Cloud business update", description: "New Azure capacity announcement", age: "5 hours ago" },
  { ticker: "INTC", title: "Operating margin update", description: "Manufacturing costs and profitability", age: "7 hours ago" },
];

const SECTOR_PERFORMANCE = [
  { name: "Technology", change: 28.4, color: "#148DFF" },
  { name: "Communication", change: 16.7, color: "#8B5CF6" },
  { name: "Consumer Cyclical", change: 12.9, color: "#567CF7" },
  { name: "Healthcare", change: 7.5, color: "#31D59B" },
  { name: "Industrials", change: 6.1, color: "#00C8FF" },
  { name: "Consumer Staples", change: 4.2, color: "#47B7EC" },
];

const headerClass = "flex items-center justify-between gap-3 border-b border-[#1b3652] pb-3";

function PanelTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className={headerClass}>
      <h2 className="text-[15px] font-semibold tracking-tight text-white sm:text-base">{title}</h2>
      {href ? (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent hover:text-white">
          View All <ArrowUpRight size={14} />
        </Link>
      ) : null}
    </div>
  );
}

export default function HomeDashboard() {
  const [region, setRegion] = useState<MarketRegion>("US");
  const [range, setRange] = useState<(typeof PERFORMANCE_RANGES)[number]>("YTD");
  const watchlist = WATCHLIST_SEED;

  return (
    <main className="w-full max-w-none min-w-0 space-y-4 px-4 py-4 pb-8 lg:px-5">
      <section
        className="relative isolate flex min-h-[142px] flex-col justify-center overflow-hidden rounded-xl border border-[#102c47] bg-[#000A17] px-5 py-5 sm:min-h-[156px] sm:px-7"
        style={{
          backgroundImage: "linear-gradient(90deg, #000A17 1%, rgba(0,10,23,.94) 27%, rgba(0,10,23,.40) 66%, rgba(0,10,23,.1)), url('/NeonBlueParticleWaveLandscape.png')",
          backgroundSize: "cover",
          backgroundPosition: "center center",
        }}
      >
        <p className="text-xs font-medium text-[#c5d5e7] sm:text-sm">Welcome to AlphaLake</p>
        <h1 className="mt-1 max-w-[800px] text-xl leading-tight font-bold tracking-tight text-white sm:text-2xl xl:text-3xl">
          Your Financial Data &amp; Analytics Platform
        </h1>
        <p className="mt-2 max-w-[750px] text-xs leading-relaxed text-[#d7e3f2] sm:text-sm">
          Analyze companies, compare performance, and get AI-powered investment insights.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {HOME_METRICS.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Panel key={metric.label} className="relative flex min-h-[114px] items-center justify-between gap-3 overflow-hidden p-4 xl:min-h-[120px]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#d2deef]">
                  <Icon size={20} className="text-accent" strokeWidth={2} />
                  <span>{metric.label}</span>
                </div>
                <div className="mt-2 truncate text-2xl font-bold tracking-tight text-white">{metric.value}</div>
                <p className="mt-1 text-xs font-medium text-gain">{metric.detail}</p>
              </div>
              {index === 0 ? null : <div className="hidden shrink-0 self-end opacity-90 sm:block"><MiniChart data={YTD_SPARK} /></div>}
            </Panel>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Panel className="min-w-0 p-4 lg:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b3652] pb-3">
            <h2 className="font-semibold text-white">Market Overview</h2>
            <div className="flex rounded-lg border border-[#1b3652] bg-[#071527] p-0.5" role="group" aria-label="Market region">
              {(["US", "EU", "Global"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRegion(value)}
                  aria-pressed={region === value}
                  className={`rounded-md px-2.5 py-1 text-xs transition-colors ${region === value ? "bg-primary font-semibold text-white" : "text-text-secondary hover:text-white"}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-[#18314b]">
            {MARKET_DATA[region].map((item) => (
              <div key={item.symbol} className="flex min-h-[67px] items-center justify-between gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-white">{item.name}</div>
                  <div className="text-[11px] text-text-secondary">{item.symbol}</div>
                </div>
                <span className="hidden text-right text-xs font-medium text-white sm:block lg:hidden xl:block">{item.value}</span>
                <span className={`w-[58px] shrink-0 text-right text-xs font-semibold ${item.change >= 0 ? "text-gain" : "text-loss"}`}>
                  {item.change > 0 ? "+" : ""}{item.change.toFixed(2)}%
                </span>
                <div className="w-[75px] shrink-0"><MiniChart data={item.trend} color={item.change < 0 ? "#FF4D5A" : "#3DDC84"} /></div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="min-w-0 p-4 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-semibold text-white">
              Portfolio Performance <Info size={15} className="text-text-secondary" />
            </h2>
            <RangePills options={PERFORMANCE_RANGES} value={range} onChange={(value) => setRange(value as (typeof PERFORMANCE_RANGES)[number])} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[11px] text-[#cbd6e8]">
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#3B82F6]" /> My Portfolio</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#8B5CF6]" /> S&amp;P 500</span>
          </div>
          <div className="mt-2"><PerformanceChart data={PERFORMANCE_SERIES[range]} /></div>
        </Panel>

        <Panel className="min-w-0 p-4 lg:col-span-3">
          <PanelTitle title="My Watchlist" href="/watchlist" />
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-text-secondary"><tr className="border-b border-[#18314b] text-left"><th className="py-2 font-medium">Ticker</th><th className="py-2 text-right font-medium">Price</th><th className="py-2 text-right font-medium">1D</th></tr></thead>
              <tbody>
                {watchlist.map((company) => (
                  <tr key={company.ticker} className="border-b border-[#142e48] last:border-0">
                    <td className="py-2"><span className="flex items-center gap-2 font-semibold text-white"><CompanyMark ticker={company.ticker} size={20} />{company.ticker}</span></td>
                    <td className="py-2 text-right text-white">${company.price.toFixed(2)}</td>
                    <td className={`py-2 text-right font-medium ${company.changePct >= 0 ? "text-gain" : "text-loss"}`}>
                      {company.changePct > 0 ? "+" : ""}{company.changePct.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Panel className="min-w-0 p-4 lg:col-span-4">
          <PanelTitle title="Recent Developments" href="/research" />
          <div className="mt-2 divide-y divide-[#18314b]">
            {DEVELOPMENT_ITEMS.map((event) => (
              <Link key={event.ticker} href="/research" className="flex items-start gap-3 py-3 hover:bg-white/[0.03]">
                <CompanyMark ticker={event.ticker} size={28} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-white">{event.ticker} — {event.title}</p>
                  <p className="mt-1 text-[11px] text-text-secondary">{event.age} · {event.description}</p>
                </div>
                <ExternalLink size={14} className="mt-1 shrink-0 text-accent" />
              </Link>
            ))}
          </div>
        </Panel>

        <Panel className="min-w-0 p-4 lg:col-span-4">
          <div className={headerClass}>
            <h2 className="text-[15px] font-semibold text-white sm:text-base">Sector Performance (YTD)</h2>
            <Link href="/research" aria-label="Open sector research" className="text-accent hover:text-white"><ChevronRight size={18}/></Link>
          </div>
          <div className="mt-4 space-y-3">
            {SECTOR_PERFORMANCE.map((sector) => (
              <div key={sector.name} className="grid grid-cols-[116px_minmax(0,1fr)_56px] items-center gap-3 text-xs sm:grid-cols-[145px_minmax(0,1fr)_56px]">
                <span className="truncate text-[#d6e0ed]">{sector.name}</span>
                <div className="h-3 overflow-hidden rounded-sm bg-[#102940]">
                  <div className="h-full rounded-sm" style={{ width: `${(sector.change / 30) * 100}%`, backgroundColor: sector.color }} />
                </div>
                <span className="text-right font-medium text-gain">+{sector.change.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="min-w-0 p-4 lg:col-span-4">
          <div className={headerClass}>
            <h2 className="inline-flex items-center gap-2 font-semibold text-white"><span className="rounded-lg bg-[#422079] p-1.5"><Sparkles size={16} /></span> AI Insights</h2>
            <Link href="/aiassistant" className="inline-flex items-center gap-1 text-xs text-accent hover:text-white">View All <ArrowUpRight size={14}/></Link>
          </div>
          <div className="mt-3 space-y-3 text-xs leading-relaxed text-[#d7e2ee]">
            <p className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> <span>Compare growth and profitability across your tracked companies.</span></p>
            <p className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> <span>Review changes in operating margins and underlying business drivers.</span></p>
            <p className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> <span>Explore reported financial results alongside source documents.</span></p>
          </div>
          <Link href="/aiassistant" className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#28507a] bg-[#0A294B] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#103b6a]">
            <Sparkles size={14} className="text-accent" /> Ask AI Assistant <ChevronRight size={14} />
          </Link>
        </Panel>
      </div>

      <p className="text-right text-[11px] text-text-secondary">Demo data shown for layout preview. Market values and insights are not live.</p>
    </main>
  );
}
