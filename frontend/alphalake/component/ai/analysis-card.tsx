import { BarChart3, Percent, TrendingUp, Wallet } from "lucide-react";
import CompanyMark from "@/component/ui/company-mark";

const metrics = [
  { label: "Revenue", value: "$35.1B", delta: "+93.6% YoY", icon: TrendingUp },
  { label: "Net Income", value: "$19.3B", delta: "+109.1% YoY", icon: BarChart3 },
  { label: "Gross Margin", value: "75.0%", delta: "+1.8 pp YoY", icon: Percent },
  { label: "EPS (Diluted)", value: "$0.78", delta: "+111.8% YoY", icon: Wallet },
];

const takeaways = [
  "Strong growth: Revenue of $35.1B (+93.6% YoY) and net income of $19.3B (+109.1% YoY) in Q3 FY2025.",
  "High profitability: Gross margin of 75.0%, up 1.8 pp YoY, reflecting strong product mix and demand.",
  "Data center momentum: Data center revenue of $30.8B, +112% YoY, accounting for 88% of total revenue.",
  "Raised outlook: Q4 FY2025 revenue guidance of ~$37.5B (±2%), above market expectations.",
];

const developments = [
  "Announced next-generation Blackwell GPUs with broader enterprise and cloud adoption.",
  "Expanded partnerships with major cloud providers for large-scale AI infrastructure.",
  "Continued investment in networking and full-stack AI platforms (CUDA, DGX, and NIM).",
];

const sources = [
  "NVIDIA Q3 FY2025 Earnings Release",
  "NVIDIA Investor Presentation",
  "SEC Form 10-Q (FY2025)",
];

export default function AnalysisCard() {
  return (
    <article className="rounded-xl border border-border bg-[#071426] p-4 md:p-5">
      <div className="mb-4 flex items-center gap-2">
        <CompanyMark ticker="NVDA" />
        <h3 className="text-base font-semibold text-white">NVIDIA (NVDA) — Financial Analysis</h3>
      </div>
      <h4 className="text-sm font-semibold text-white">Executive Summary</h4>
      <p className="mt-2 text-sm leading-6 text-text-secondary">
        NVIDIA continues to show exceptional financial performance, driven by strong demand for its data center GPUs, AI infrastructure, and expanding enterprise adoption. The company reported Q3 FY2025 revenue of $35.1B, up +93.6% YoY, with continued margin strength and raised guidance for the next quarter.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="rounded-lg border border-border bg-card px-3 py-3">
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <Icon size={14} className="text-gain" />
                {metric.label}
              </div>
              <div className="mt-2 text-lg font-semibold text-white">{metric.value}</div>
              <div className="text-xs font-medium text-gain">{metric.delta}</div>
            </div>
          );
        })}
      </div>
      <h4 className="mt-5 text-sm font-semibold text-white">Key Takeaways</h4>
      <ul className="mt-2 space-y-2">
        {takeaways.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-6 text-text-secondary">
            <TrendingUp size={14} className="mt-1 shrink-0 text-primary" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <h4 className="mt-5 text-sm font-semibold text-white">Recent Developments</h4>
      <ol className="mt-2 space-y-2">
        {developments.map((item, index) => (
          <li key={item} className="flex gap-2 text-sm leading-6 text-text-secondary">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[11px] text-accent">
              {index + 1}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
      <h4 className="mt-5 text-sm font-semibold text-white">Outlook</h4>
      <p className="mt-2 text-sm leading-6 text-text-secondary">
        The outlook remains positive, supported by persistent AI demand, expanding data center capacity, and a strong product roadmap. Key risks include increased competition, supply constraints, and potential macro/industry cyclicality.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-text-secondary">Sources</span>
        {sources.map((source, index) => (
          <span key={source} className="rounded-full border border-border px-2.5 py-1 text-xs text-accent">
            {index + 1} {source}
          </span>
        ))}
      </div>
    </article>
  );
}
