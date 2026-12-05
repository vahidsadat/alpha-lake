"use client";

import { useMemo, useState } from "react";
import {
  Columns3,
  Cpu,
  Filter,
  Plus,
  Radio,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
} from "lucide-react";
import MiniChart from "@/component/charts/mini-chart";
import CompanyMark from "@/component/ui/company-mark";
import { Button, fieldClass, FilterChips, Modal, PageHeader, Panel } from "@/component/ui/controls";
import DataTable, { type Column } from "@/component/ui/data-table";
import StatCard from "@/component/ui/stat-card";
import { DAY_SPARK, WATCHLIST_CATALOG, WATCHLIST_SEED, YTD_SPARK, type WatchItem } from "@/data/placeholder";
import { formatCompact, formatMoney, formatPct } from "@/utils/format";

const sectorIcon: Record<string, typeof Cpu> = {
  Technology: Cpu,
  "Communication Services": Radio,
  "Consumer Discretionary": ShoppingBag,
  "Consumer Staples": Utensils,
};

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchItem[]>(WATCHLIST_SEED);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showCap, setShowCap] = useState(true);
  const [adding, setAdding] = useState(false);
  const [choice, setChoice] = useState("");
  const [menuTicker, setMenuTicker] = useState<string | null>(null);

  const sectors = ["All", ...Array.from(new Set(items.map((item) => item.sector)))];
  const visible = items.filter((item) => {
    if (tab === "gainers" && item.changePct <= 0) return false;
    if (tab === "losers" && item.changePct >= 0) return false;
    if (sector !== "All" && item.sector !== sector) return false;
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return item.ticker.toLowerCase().includes(needle) || item.name.toLowerCase().includes(needle);
  });
  const gainers = items.filter((item) => item.changePct > 0).length;
  const losers = items.filter((item) => item.changePct < 0).length;
  const available = WATCHLIST_CATALOG.filter((item) => !items.some((saved) => saved.ticker === item.ticker));

  const columns = useMemo<Column<WatchItem>[]>(() => {
    const base: Column<WatchItem>[] = [
      {
        key: "company",
        header: "Company",
        sortable: true,
        sortValue: (row) => row.name,
        render: (row) => (
          <span className="inline-flex items-center gap-2">
            <CompanyMark ticker={row.ticker} />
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
        render: (row) => <span className="rounded-md bg-[#10233D] px-2 py-1 text-xs font-medium">{row.ticker}</span>,
      },
      {
        key: "price",
        header: "Price",
        align: "right",
        sortable: true,
        sortValue: (row) => row.price,
        render: (row) => formatMoney(row.price),
      },
      {
        key: "change",
        header: "Daily Change",
        align: "right",
        sortable: true,
        sortValue: (row) => row.changePct,
        render: (row) => (
          <span className={row.changePct >= 0 ? "text-gain" : "text-loss"}>
            {formatPct(row.changePct)} ({row.changeAbs >= 0 ? "+" : "-"}
            {formatMoney(Math.abs(row.changeAbs))})
          </span>
        ),
      },
    ];
    if (showCap) {
      base.push({
        key: "cap",
        header: "Market Cap",
        align: "right",
        sortable: true,
        sortValue: (row) => row.marketCap,
        render: (row) => formatCompact(row.marketCap),
      });
    }
    base.push(
      {
        key: "sector",
        header: "Sector",
        sortable: true,
        sortValue: (row) => row.sector,
        render: (row) => {
          const Icon = sectorIcon[row.sector] ?? Cpu;
          return (
            <span className="inline-flex items-center gap-2 text-text-secondary">
              <Icon size={14} />
              {row.sector}
            </span>
          );
        },
      },
      {
        key: "star",
        header: "",
        render: (row) => (
          <span className="relative inline-flex items-center gap-1">
            <button
              type="button"
              aria-label={`Remove ${row.ticker} from watchlist`}
              className="text-primary"
              onClick={(event) => {
                event.stopPropagation();
                setItems((current) => current.filter((item) => item.ticker !== row.ticker));
              }}
            >
              <Star size={16} fill="currentColor" />
            </button>
            <button
              type="button"
              aria-label={`More actions for ${row.ticker}`}
              className="px-1 text-text-secondary hover:text-white"
              onClick={(event) => {
                event.stopPropagation();
                setMenuTicker((current) => (current === row.ticker ? null : row.ticker));
              }}
            >
              ···
            </button>
            {menuTicker === row.ticker ? (
              <span className="absolute right-0 top-7 z-10 w-40 rounded-lg border border-border bg-[#0B1C33] p-1 text-left shadow-xl">
                <button
                  type="button"
                  className="w-full rounded-md px-3 py-2 text-left text-xs hover:bg-card-hover"
                  onClick={(event) => {
                    event.stopPropagation();
                    setItems((current) => current.filter((item) => item.ticker !== row.ticker));
                    setMenuTicker(null);
                  }}
                >
                  Remove
                </button>
              </span>
            ) : null}
          </span>
        ),
      },
    );
    return base;
  }, [menuTicker, showCap]);

  return (
    <main className="space-y-4 p-4 md:p-6">
      <PageHeader
        icon={<Star size={26} fill="currentColor" />}
        title="My Watchlist"
        description="Track your selected companies, monitor performance, and stay updated with key developments."
        meta={<p className="text-xs text-text-secondary">Last updated: Nov 17, 2026, 16:23 UTC</p>}
      />

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Companies" value={String(items.length)} hint="+2 vs. last week" positive icon={<Sparkles size={14} />} />
        <StatCard label="Watchlist Value" value={formatCompact(3426820)} delta="+6.8% (YTD)" positive />
        <StatCard label="Daily Performance" value={formatPct(1.32)} delta={formatMoney(44620)} positive extra={<MiniChart data={DAY_SPARK} />} />
        <StatCard label="YTD Performance" value={formatPct(21.48)} extra={<MiniChart data={YTD_SPARK} />} />
      </section>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <FilterChips
          value={tab}
          onChange={setTab}
          options={[
            { id: "all", label: `All (${items.length})` },
            { id: "gainers", label: `Gainers (${gainers})` },
            { id: "losers", label: `Losers (${losers})` },
          ]}
        />
        <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
          <div className="relative min-w-[200px] flex-1 xl:max-w-xs">
            <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-secondary" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search in watchlist..."
              aria-label="Search in watchlist"
              className={`${fieldClass} pl-8`}
            />
          </div>
          <div className="relative">
            <Button variant="secondary" onClick={() => setFiltersOpen((open) => !open)}>
              <Filter size={15} /> Filters
            </Button>
            {filtersOpen ? (
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-lg border border-border bg-[#0B1C33] p-2 shadow-xl">
                <label className="block text-xs text-text-secondary">
                  Sector
                  <select className={`${fieldClass} mt-1`} value={sector} onChange={(event) => setSector(event.target.value)}>
                    {sectors.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
              </div>
            ) : null}
          </div>
          <Button variant="secondary" onClick={() => setShowCap((value) => !value)} aria-pressed={showCap}>
            <Columns3 size={15} /> Columns
          </Button>
          <Button onClick={() => setAdding(true)} disabled={!available.length}>
            <Plus size={15} /> Add Company
          </Button>
        </div>
      </div>

      <Panel>
        {items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="relative text-primary">
              <Star size={42} />
              <Sparkles size={16} className="absolute -top-2 -right-3" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Your watchlist is empty</h2>
            <p className="mt-1 max-w-md text-sm text-text-secondary">
              Save companies to track their performance, news, and key metrics in one place.
            </p>
            <Button className="mt-4" onClick={() => setAdding(true)}>
              <Plus size={15} /> Add Your First Company
            </Button>
          </div>
        ) : visible.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-text-secondary">No companies match these filters.</p>
        ) : (
          <DataTable columns={columns} rows={visible} rowKey={(row) => row.ticker} />
        )}
      </Panel>

      {adding ? (
        <Modal title="Add Company" onClose={() => setAdding(false)}>
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              const next = available.find((item) => item.ticker === choice);
              if (!next) return;
              setItems((current) => [...current, next]);
              setChoice("");
              setAdding(false);
            }}
          >
            <label className="block text-sm text-text-secondary">
              Company
              <select className={`${fieldClass} mt-1`} value={choice} onChange={(event) => setChoice(event.target.value)} required>
                <option value="">Select a company</option>
                {available.map((item) => (
                  <option key={item.ticker} value={item.ticker}>
                    {item.ticker} — {item.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setAdding(false)}>Cancel</Button>
              <Button type="submit">Add</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </main>
  );
}
