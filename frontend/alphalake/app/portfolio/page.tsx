"use client";

import { useMemo, useRef, useState } from "react";
import {
  Briefcase,
  Calendar,
  ChevronDown,
  Download,
  Gauge,
  Info,
  Layers,
  Plus,
  TrendingUp,
  Upload,
  Wallet,
} from "lucide-react";
import AllocationDonut from "@/component/charts/allocation-donut";
import PerformanceChart from "@/component/charts/performance-chart";
import CompanyMark from "@/component/ui/company-mark";
import { Button, fieldClass, Modal, PageHeader, Panel, RangePills } from "@/component/ui/controls";
import DataTable, { type Column } from "@/component/ui/data-table";
import StatCard from "@/component/ui/stat-card";
import {
  ALLOCATION,
  PERFORMANCE_RANGES,
  PERFORMANCE_SERIES,
  PORTFOLIO_BASELINE,
  PORTFOLIO_CASH,
  PORTFOLIO_HOLDINGS,
  type Holding,
} from "@/data/placeholder";
import { formatMoney, formatNumber, formatPct, formatSignedMoney } from "@/utils/format";

const currency = "EUR" as const;

function marketValue(holding: Holding) {
  return holding.shares * holding.price;
}

function gainAmount(holding: Holding) {
  return (holding.price - holding.avgCost) * holding.shares;
}

const seededValue = PORTFOLIO_HOLDINGS.reduce((sum, holding) => sum + marketValue(holding), 0);
const otherAssets = PORTFOLIO_BASELINE - seededValue - PORTFOLIO_CASH;

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>(PORTFOLIO_HOLDINGS);
  const [range, setRange] = useState<(typeof PERFORMANCE_RANGES)[number]>("YTD");
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [ioOpen, setIoOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ ticker: "", company: "", shares: "", avgCost: "", price: "" });
  const [formError, setFormError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const portfolioValue = holdings.reduce((sum, holding) => sum + marketValue(holding), 0) + PORTFOLIO_CASH + otherAssets;
  const visible = holdings.filter((holding) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return holding.ticker.toLowerCase().includes(needle) || holding.company.toLowerCase().includes(needle);
  });

  const columns = useMemo<Column<Holding>[]>(
    () => [
      {
        key: "ticker",
        header: "Ticker",
        sortable: true,
        sortValue: (row) => row.ticker,
        render: (row) => (
          <span className="inline-flex items-center gap-2 font-medium text-white">
            <CompanyMark ticker={row.ticker} size={26} />
            {row.ticker}
          </span>
        ),
      },
      {
        key: "company",
        header: "Company",
        sortable: true,
        sortValue: (row) => row.company,
        render: (row) => <span className="text-text-secondary">{row.company}</span>,
      },
      {
        key: "shares",
        header: "Shares",
        align: "right",
        sortable: true,
        sortValue: (row) => row.shares,
        render: (row) => formatNumber(row.shares),
      },
      {
        key: "avg",
        header: "Avg. Cost",
        align: "right",
        sortable: true,
        sortValue: (row) => row.avgCost,
        render: (row) => formatMoney(row.avgCost, currency),
      },
      {
        key: "price",
        header: "Current Price",
        align: "right",
        sortable: true,
        sortValue: (row) => row.price,
        render: (row) => formatMoney(row.price, currency),
      },
      {
        key: "value",
        header: "Market Value",
        align: "right",
        sortable: true,
        sortValue: (row) => marketValue(row),
        render: (row) => formatMoney(marketValue(row), currency),
      },
      {
        key: "gain",
        header: "Gain / Loss",
        align: "right",
        sortable: true,
        sortValue: (row) => gainAmount(row),
        render: (row) => {
          const amount = gainAmount(row);
          const pct = ((row.price - row.avgCost) / row.avgCost) * 100;
          return (
            <span className={amount >= 0 ? "text-gain" : "text-loss"}>
              {formatSignedMoney(amount, currency)} ({formatPct(pct)})
            </span>
          );
        },
      },
      {
        key: "allocation",
        header: "Allocation",
        align: "right",
        sortable: true,
        sortValue: (row) => marketValue(row),
        render: (row) => `${((marketValue(row) / portfolioValue) * 100).toFixed(1)}%`,
      },
    ],
    [portfolioValue],
  );

  function addHolding(next: Holding) {
    setHoldings((current) => {
      const existing = current.find((item) => item.ticker === next.ticker);
      if (!existing) return [...current, next];
      const shares = existing.shares + next.shares;
      const avgCost = (existing.shares * existing.avgCost + next.shares * next.avgCost) / shares;
      return current.map((item) =>
        item.ticker === next.ticker ? { ...item, shares, avgCost, price: next.price, company: next.company } : item,
      );
    });
  }

  function submitTransaction(event: React.FormEvent) {
    event.preventDefault();
    const shares = Number(form.shares);
    const avgCost = Number(form.avgCost);
    const price = Number(form.price);
    if (!form.ticker.trim() || !form.company.trim() || !(shares > 0) || !(avgCost > 0) || !(price > 0)) {
      setFormError("Enter a ticker, company, and positive share and price values.");
      return;
    }
    addHolding({
      ticker: form.ticker.trim().toUpperCase(),
      company: form.company.trim(),
      shares,
      avgCost,
      price,
    });
    setForm({ ticker: "", company: "", shares: "", avgCost: "", price: "" });
    setFormError("");
    setAdding(false);
  }

  function exportCsv() {
    const lines = [
      "ticker,company,shares,avgCost,price",
      ...holdings.map((holding) =>
        [holding.ticker, holding.company, holding.shares, holding.avgCost, holding.price].join(","),
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "alphalake-portfolio.csv";
    link.click();
    URL.revokeObjectURL(url);
    setIoOpen(false);
  }

  async function importCsv(file: File) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const start = lines[0]?.toLowerCase().includes("ticker") ? 1 : 0;
    const parsed: Holding[] = [];
    for (const line of lines.slice(start)) {
      const [ticker, company, shares, avgCost, price] = line.split(",").map((part) => part.trim());
      const next = { ticker: ticker?.toUpperCase() ?? "", company: company ?? "", shares: Number(shares), avgCost: Number(avgCost), price: Number(price) };
      if (next.ticker && next.company && next.shares > 0 && next.avgCost > 0 && next.price > 0) parsed.push(next);
    }
    if (parsed.length) setHoldings(parsed);
    setIoOpen(false);
  }

  return (
    <main className="space-y-4 p-4 md:p-6">
      <PageHeader
        icon={<Briefcase size={26} />}
        title="Portfolio"
        description="Track your investments, analyze performance, and monitor allocation."
        meta={<p className="text-xs text-text-secondary">Last updated: Nov 17, 2026, 16:23 UTC</p>}
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Button variant="secondary" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
            My Portfolio
            <ChevronDown size={16} />
          </Button>
          {menuOpen ? (
            <div className="absolute z-20 mt-2 w-44 rounded-lg border border-border bg-[#0B1C33] p-1 shadow-xl">
              <button type="button" className="w-full rounded-md bg-primary/20 px-3 py-2 text-left text-sm" onClick={() => setMenuOpen(false)}>
                My Portfolio
              </button>
            </div>
          ) : null}
        </div>
        <Button onClick={() => setAdding(true)}>
          <Plus size={16} />
          Add Transaction
        </Button>
        <div className="relative">
          <Button variant="secondary" onClick={() => setIoOpen((open) => !open)} aria-expanded={ioOpen}>
            <Download size={16} />
            Import / Export
          </Button>
          {ioOpen ? (
            <div className="absolute z-20 mt-2 w-44 rounded-lg border border-border bg-[#0B1C33] p-1 shadow-xl">
              <button type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-card-hover" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Import CSV
              </button>
              <button type="button" className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-card-hover" onClick={exportCsv}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importCsv(file);
              event.target.value = "";
            }}
          />
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={<Layers size={14} />}
          label="Portfolio Value"
          value={formatMoney(portfolioValue, currency)}
          delta={`${formatSignedMoney(24892.4, currency)} (${formatPct(19.23)})`}
          positive
        />
        <StatCard icon={<TrendingUp size={14} />} label="Total Return" value={formatPct(19.23)} delta={formatSignedMoney(24892.4, currency)} positive />
        <StatCard icon={<Calendar size={14} />} label="Today's Return" value={formatPct(1.48)} delta={formatSignedMoney(2252.17, currency)} positive />
        <StatCard icon={<Gauge size={14} />} label="Annualized Return" value={formatPct(16.37)} hint="Since Jan 1, 2025" positive />
        <StatCard
          icon={<Wallet size={14} />}
          label="Cash Balance"
          value={formatMoney(PORTFOLIO_CASH, currency)}
          hint={`${((PORTFOLIO_CASH / portfolioValue) * 100).toFixed(1)}% of portfolio`}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.85fr)]">
        <Panel className="p-4">
          <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                Portfolio Performance
                <Info size={14} className="text-text-secondary" />
              </h2>
              <div className="flex items-center gap-3 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#3B82F6]" /> My Portfolio</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#8B5CF6]" /> S&P 500</span>
              </div>
            </div>
            <RangePills options={PERFORMANCE_RANGES} value={range} onChange={(value) => setRange(value as typeof range)} />
          </div>
          <PerformanceChart data={PERFORMANCE_SERIES[range]} />
        </Panel>
        <Panel className="p-4">
          <h2 className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-white">
            Asset Allocation
            <Info size={14} className="text-text-secondary" />
          </h2>
          <AllocationDonut slices={ALLOCATION} centerValue={formatMoney(portfolioValue, currency)} centerLabel="Total Value" />
        </Panel>
      </section>

      <Panel>
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-white">
            Holdings ({visible.length})
            <Info size={14} className="text-text-secondary" />
          </h2>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search holdings..."
            className={`${fieldClass} sm:max-w-xs`}
            aria-label="Search holdings"
          />
        </div>
        {visible.length ? (
          <DataTable columns={columns} rows={visible} rowKey={(row) => row.ticker} minWidth={980} />
        ) : (
          <p className="px-4 py-10 text-center text-sm text-text-secondary">No holdings match that search.</p>
        )}
      </Panel>

      {adding ? (
        <Modal title="Add Transaction" onClose={() => setAdding(false)}>
          <form className="space-y-3" onSubmit={submitTransaction}>
            <label className="block text-sm text-text-secondary">
              Ticker
              <input className={`${fieldClass} mt-1`} value={form.ticker} onChange={(event) => setForm({ ...form, ticker: event.target.value })} />
            </label>
            <label className="block text-sm text-text-secondary">
              Company
              <input className={`${fieldClass} mt-1`} value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} />
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="block text-sm text-text-secondary">
                Shares
                <input className={`${fieldClass} mt-1`} inputMode="decimal" value={form.shares} onChange={(event) => setForm({ ...form, shares: event.target.value })} />
              </label>
              <label className="block text-sm text-text-secondary">
                Avg. cost
                <input className={`${fieldClass} mt-1`} inputMode="decimal" value={form.avgCost} onChange={(event) => setForm({ ...form, avgCost: event.target.value })} />
              </label>
              <label className="block text-sm text-text-secondary">
                Price
                <input className={`${fieldClass} mt-1`} inputMode="decimal" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
              </label>
            </div>
            {formError ? <p className="text-sm text-loss">{formError}</p> : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setAdding(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </main>
  );
}
