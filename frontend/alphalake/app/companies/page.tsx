"use client";
 
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  LineChart,
  MoreHorizontal,
  Newspaper,
  Search,
  Star,
} from "lucide-react";
import CompanyMark from "@/component/ui/company-mark";
import { Button, fieldClass, FilterChips, Modal, PageHeader, Panel } from "@/component/ui/controls";
import DataTable, { type Column } from "@/component/ui/data-table";
import { COMPANY_EVENTS, type ListedCompany } from "@/data/placeholder";
import { cn } from "@/utils/format";
import { getAllCompanies } from "@/utils/api";
 
const tabs = [
  { id: "all", label: "All Companies" },
  { id: "sp500", label: "S&P 500" },
  { id: "nasdaq", label: "NASDAQ 100" },
  { id: "coverage", label: "My Coverage" },
];
 
// The API sends ratios (0.064 = 6.4%). Intl multiplies by 100 itself, so keep raw ratios in state.
const pctFmt = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const moneyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
 
const pct = (v: number | null) => (v == null ? "—" : pctFmt.format(v));
const money = (v: number | null) => (v == null ? "—" : moneyFmt.format(v));
const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—";
 
const toListedCompany = (r: any): ListedCompany => ({
  cik: r.cik,
  ticker: r.ticker,
  name: r.company ?? r.ticker,
  sector: r.sector ?? "Unknown",
  exchange: (r.exchange ?? "Unknown").toUpperCase(),
  periodDate: r.period_date ?? null,
  revenue: r.revenue ?? null,
  revenueGrowth: r.revenue_growth_yoy ?? null,
  netMargin: r.net_profit_margin ?? null,
  operatingMargin: r.operating_margin ?? null,
  fcf: r.free_cash_flow ?? null,
});
 
export default function CompaniesPage() {
  const [companies, setCompanies] = useState<ListedCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
 
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const [cap, setCap] = useState("All");
  const [exchange, setExchange] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState("");
  const [panelTab, setPanelTab] = useState("Overview");
  const [stars, setStars] = useState<string[]>([]);
  const [menu, setMenu] = useState<string | null>(null);
  const [fullPage, setFullPage] = useState(false);
 
  const sectors = ["All", ...Array.from(new Set(companies.map((c) => c.sector)))];
  const exchanges = ["All", ...Array.from(new Set(companies.map((c) => c.exchange)))];
 
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return companies.filter((company) => {
      const rev = company.revenue ?? 0;
      if (sector !== "All" && company.sector !== sector) return false;
      if (exchange !== "All" && company.exchange !== exchange) return false;
      if (cap === "Mega" && rev < 200e9) return false;
      if (cap === "Large" && (rev < 10e9 || rev >= 200e9)) return false;
      if (cap === "Mid" && rev >= 10e9) return false;
      if (!needle) return true;
      return (
        company.name.toLowerCase().includes(needle) ||
        company.ticker.toLowerCase().includes(needle) ||
        (company.cik ?? "").toLowerCase().includes(needle)
      );
    });
  }, [companies, cap, exchange, query, sector]);
 
  useEffect(() => {
    setPage(1);
  }, [tab, query, sector, cap, exchange, pageSize]);
 
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await getAllCompanies(); // undefined on network error
        if (cancelled) return;
        if (!response?.ok) {
          setError("Could not load companies. Check that the API is running and try again.");
          return;
        }
        const data = await response.json();
        if (cancelled) return;
        setCompanies((data.result ?? []).map(toListedCompany));
      } catch {
        if (!cancelled) setError("Could not read the companies response.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
 
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages);
  const start = (safePage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);
  const active = companies.find((company) => company.ticker === selected) ?? filtered[0];
 
  function toggleStar(ticker: string) {
    setStars((current) => (current.includes(ticker) ? current.filter((item) => item !== ticker) : [...current, ticker]));
  }
 
  const columns = useMemo<Column<ListedCompany>[]>(
    () => [
      {
        key: "company",
        header: "Company",
        sortable: true,
        sortValue: (row) => row.name,
        render: (row) => (
          <span className="inline-flex items-center gap-2">
            <CompanyMark ticker={row.ticker} size={26} />
            <span>
              <span className="block font-medium text-white">{row.name}</span>
            </span>
          </span>
        ),
      },
      {
        key: "ticker",
        header: "Ticker",
        sortable: true,
        sortValue: (row) => row.ticker,
        render: (row) => <span className="rounded-md bg-[#10233D] px-2 py-1 text-xs">{row.ticker}</span>,
      },
      {
        key: "sector",
        header: "Sector",
        sortable: true,
        sortValue: (row) => row.sector,
        render: (row) => <span className="text-text-secondary">{row.sector}</span>,
      },
      {
        key: "exchange",
        header: "Exchange",
        sortable: true,
        sortValue: (row) => row.exchange,
        render: (row) => <span className="text-text-secondary">{row.exchange}</span>,
      },
      {
        key: "revenue",
        header: "Revenue (FY)",
        align: "right",
        sortable: true,
        sortValue: (row) => row.revenue ?? -Infinity,
        render: (row) => money(row.revenue),
      },
      {
        key: "revenuegrowth",
        header: "Revenue Growth",
        align: "right",
        sortable: true,
        sortValue: (row) => row.revenueGrowth ?? -Infinity,
        render: (row) => pct(row.revenueGrowth),
      },
      {
        key: "net_margin",
        header: "Net Margin",
        align: "right",
        sortable: true,
        sortValue: (row) => row.netMargin ?? -Infinity,
        render: (row) => pct(row.netMargin),
      },
      {
        key: "operating_margin",
        header: "Operating Margin",
        align: "right",
        sortable: true,
        sortValue: (row) => row.operatingMargin ?? -Infinity,
        render: (row) => pct(row.operatingMargin),
      },
      {
        key: "fcf",
        header: "FCF (FY)",
        align: "right",
        sortable: true,
        sortValue: (row) => row.fcf ?? -Infinity,
        render: (row) => money(row.fcf),
      },
      {
        key: "actions",
        header: "Actions",
        align: "right",
        render: (row) => (
          <span className="relative inline-flex items-center gap-2">
            <button
              type="button"
              aria-label={`${stars.includes(row.ticker) ? "Unstar" : "Star"} ${row.ticker}`}
              className={stars.includes(row.ticker) ? "text-primary" : "text-text-secondary"}
              onClick={(event) => {
                event.stopPropagation();
                toggleStar(row.ticker);
              }}
            >
              <Star size={15} fill={stars.includes(row.ticker) ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              aria-label={`More actions for ${row.ticker}`}
              className="text-text-secondary hover:text-white"
              onClick={(event) => {
                event.stopPropagation();
                setMenu((current) => (current === row.ticker ? null : row.ticker));
              }}
            >
              <MoreHorizontal size={16} />
            </button>
            {menu === row.ticker ? (
              <span className="absolute right-0 top-7 z-10 w-36 rounded-lg border border-border bg-[#0B1C33] p-1 text-left shadow-xl">
                <button
                  type="button"
                  className="w-full rounded-md px-3 py-2 text-left text-xs hover:bg-card-hover"
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelected(row.ticker);
                    setMenu(null);
                  }}
                >
                  View overview
                </button>
              </span>
            ) : null}
          </span>
        ),
      },
    ],
    [menu, stars],
  );
 
  // Placeholder activity feed until a real news/filings endpoint exists.
  const events =
    active?.ticker === "NVDA"
      ? COMPANY_EVENTS
      : [
          { id: "a", title: `${active?.ticker ?? ""} – latest filing processed`, time: "1 day ago", kind: "earnings" as const },
          { id: "b", title: `Analyst note published on ${active?.name ?? "this company"}`, time: "2 days ago", kind: "note" as const },
        ];
 
  return (
    <main className="space-y-4 p-4 md:p-6">
      <PageHeader
        icon={<Building2 size={26} />}
        title="Companies"
        description="Explore public companies, view key metrics, and analyze financial performance."
      />
      <FilterChips options={tabs} value={tab} onChange={setTab} />
      <div className="flex flex-wrap items-center gap-2">
        <select className={`${fieldClass} w-auto`} aria-label="Sector" value={sector} onChange={(event) => setSector(event.target.value)}>
          {sectors.map((option) => (
            <option key={option} value={option}>{option === "All" ? "Sector: All" : option}</option>
          ))}
        </select>
        <select className={`${fieldClass} w-auto`} aria-label="Revenue" value={cap} onChange={(event) => setCap(event.target.value)}>
          {["All", "Mega", "Large", "Mid"].map((option) => (
            <option key={option} value={option}>{option === "All" ? "Revenue: All" : option}</option>
          ))}
        </select>
        <select className={`${fieldClass} w-auto`} aria-label="Exchange" value={exchange} onChange={(event) => setExchange(event.target.value)}>
          {exchanges.map((option) => (
            <option key={option} value={option}>{option === "All" ? "Exchange: All" : option}</option>
          ))}
        </select>
        <button
          type="button"
          className="text-sm text-accent"
          onClick={() => {
            setSector("All");
            setCap("All");
            setExchange("All");
            setQuery("");
          }}
        >
          Clear Filters
        </button>
      </div>
 
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel>
          <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative sm:max-w-sm sm:flex-1">
              <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-secondary" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search companies by name, ticker, or CIK..."
                aria-label="Search companies"
                className={`${fieldClass} pl-8`}
              />
            </div>
            <p className="text-xs text-text-secondary">
              Showing {filtered.length ? start + 1 : 0}–{Math.min(start + pageSize, filtered.length)} of {filtered.length} companies
            </p>
          </div>
          {loading ? (
            <p className="px-4 py-12 text-center text-sm text-text-secondary">Loading companies…</p>
          ) : error ? (
            <p className="px-4 py-12 text-center text-sm text-loss">{error}</p>
          ) : rows.length ? (
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(row) => row.ticker}
              selectedKey={active?.ticker}
              onRow={(row) => setSelected(row.ticker)}
            />
          ) : (
            <p className="px-4 py-12 text-center text-sm text-text-secondary">No companies match these filters.</p>
          )}
          <div className="flex flex-col gap-3 px-4 py-3 text-sm text-text-secondary sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex items-center gap-2">
              Rows per page:
              <select
                className="rounded-md border border-border bg-transparent px-2 py-1"
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
              >
                {[10, 25, 50].map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous page"
                className="rounded-md p-1 hover:bg-card-hover disabled:opacity-40"
                disabled={safePage === 1}
                onClick={() => setPage(safePage - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: pages }, (_, index) => index + 1).slice(0, 5).map((number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setPage(number)}
                  className={cn("h-8 min-w-8 rounded-md px-2", number === safePage ? "bg-primary text-white" : "hover:bg-card-hover")}
                >
                  {number}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next page"
                className="rounded-md p-1 hover:bg-card-hover disabled:opacity-40"
                disabled={safePage === pages}
                onClick={() => setPage(safePage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </Panel>
 
        {active ? (
          <Panel className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <CompanyMark ticker={active.ticker} size={36} />
                <div>
                  <div className="font-semibold">{active.ticker}</div>
                  <div className="text-xs text-text-secondary">{active.name}</div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Save company"
                className={stars.includes(active.ticker) ? "text-primary" : "text-text-secondary"}
                onClick={() => toggleStar(active.ticker)}
              >
                <Star size={18} fill={stars.includes(active.ticker) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="mt-4 flex gap-4 border-b border-border text-sm">
              {["Overview", "Financials", "Filings", "News"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPanelTab(item)}
                  className={cn("border-b-2 pb-2", panelTab === item ? "border-primary text-white" : "border-transparent text-text-secondary")}
                >
                  {item}
                </button>
              ))}
            </div>
 
            {panelTab === "Overview" ? (
              <div className="pt-4">
                <div className="text-3xl font-semibold">{money(active.revenue)}</div>
                <div className="text-xs text-text-secondary">Revenue (FY)</div>
                <div className={(active.revenueGrowth ?? 0) >= 0 ? "mt-1 text-sm text-gain" : "mt-1 text-sm text-loss"}>
                  {pct(active.revenueGrowth)} year over year
                </div>
                <p className="mt-1 text-xs text-text-secondary">Period ending {fmtDate(active.periodDate)}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-xs text-text-secondary">Net Margin</dt><dd>{pct(active.netMargin)}</dd></div>
                  <div><dt className="text-xs text-text-secondary">Operating Margin</dt><dd>{pct(active.operatingMargin)}</dd></div>
                  <div><dt className="text-xs text-text-secondary">FCF (FY)</dt><dd>{money(active.fcf)}</dd></div>
                  <div><dt className="text-xs text-text-secondary">Sector</dt><dd>{active.sector}</dd></div>
                </dl>
                <h3 className="mt-4 text-sm font-semibold">Recent Developments</h3>
                <ul className="mt-2 space-y-3">
                  {events.map((event) => (
                    <li key={event.id} className="flex gap-2 text-sm">
                      {event.kind === "earnings" ? (
                        <BarChart3 size={16} className="mt-0.5 text-gain" />
                      ) : event.kind === "product" ? (
                        <LineChart size={16} className="mt-0.5 text-accent" />
                      ) : (
                        <Newspaper size={16} className="mt-0.5 text-primary" />
                      )}
                      <span>
                        <span className="block text-white">{event.title}</span>
                        <span className="text-xs text-text-secondary">{event.time}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <Button className="mt-4 w-full" onClick={() => setFullPage(true)}>
                  <BarChart3 size={16} /> View Full Company Page
                </Button>
              </div>
            ) : null}
 
            {panelTab === "Financials" ? (
              <dl className="space-y-3 pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-text-secondary">Revenue (FY)</dt><dd>{money(active.revenue)}</dd></div>
                <div className="flex justify-between"><dt className="text-text-secondary">Revenue Growth (YoY)</dt><dd>{pct(active.revenueGrowth)}</dd></div>
                <div className="flex justify-between"><dt className="text-text-secondary">Operating Margin</dt><dd>{pct(active.operatingMargin)}</dd></div>
                <div className="flex justify-between"><dt className="text-text-secondary">Net Margin</dt><dd>{pct(active.netMargin)}</dd></div>
                <div className="flex justify-between"><dt className="text-text-secondary">Free Cash Flow (FY)</dt><dd>{money(active.fcf)}</dd></div>
              </dl>
            ) : null}
 
            {panelTab === "Filings" ? (
              <ul className="space-y-3 pt-4 text-sm">
                {["10-Q", "10-K", "8-K"].map((form) => (
                  <li key={form} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
                    <FileText size={14} className="text-accent" />
                    {active.ticker} {form}
                    <span className="ml-auto text-xs text-text-secondary">Sample filing</span>
                  </li>
                ))}
              </ul>
            ) : null}
 
            {panelTab === "News" ? (
              <ul className="space-y-3 pt-4 text-sm text-text-secondary">
                <li className="flex gap-2">
                  <Newspaper size={14} className="mt-0.5" /> Coverage note for {active.name}. News is not connected yet.
                </li>
              </ul>
            ) : null}
          </Panel>
        ) : null}
      </div>
 
      {fullPage && active ? (
        <Modal title={`${active.ticker} · ${active.name}`} onClose={() => setFullPage(false)}>
          <p className="text-sm leading-6 text-text-secondary">
            {active.name} trades on {active.exchange} and is grouped in {active.sector}. Figures are for the fiscal period ending{" "}
            {fmtDate(active.periodDate)}.
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-text-secondary">Revenue (FY)</dt><dd>{money(active.revenue)}</dd></div>
            <div><dt className="text-xs text-text-secondary">FCF (FY)</dt><dd>{money(active.fcf)}</dd></div>
            <div><dt className="text-xs text-text-secondary">Revenue Growth</dt><dd>{pct(active.revenueGrowth)}</dd></div>
            <div><dt className="text-xs text-text-secondary">Net Margin</dt><dd>{pct(active.netMargin)}</dd></div>
            <div><dt className="text-xs text-text-secondary">Operating Margin</dt><dd>{pct(active.operatingMargin)}</dd></div>
            <div><dt className="text-xs text-text-secondary">CIK</dt><dd>{active.cik}</dd></div>
          </dl>
        </Modal>
      ) : null}
    </main>
  );
}
 