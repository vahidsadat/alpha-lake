"use client";

import { useMemo, useState } from "react";
import { BarChart3, FileText, Newspaper, Scale, Search } from "lucide-react";
import CompanyMark from "@/component/ui/company-mark";
import { fieldClass, FilterChips, PageHeader, Panel } from "@/component/ui/controls";
import DataTable, { type Column } from "@/component/ui/data-table";
import { RESEARCH_DOCS, SAVED_RESEARCH, type ResearchDoc } from "@/data/placeholder";
import { cn } from "@/utils/format";

const typeIcon = {
  Earnings: BarChart3,
  "Analyst Report": Scale,
  "SEC Filing": FileText,
  News: Newspaper,
};

function Sentiment({ value }: { value: ResearchDoc["sentiment"] }) {
  const tone = value === "Bullish" ? "text-gain" : value === "Bearish" ? "text-loss" : "text-amber-300";
  return <span className={cn("text-sm font-medium", tone)}>{value === "Bullish" ? "↑" : value === "Bearish" ? "↓" : "–"} {value}</span>;
}

export default function ResearchPage() {
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [savedOnly, setSavedOnly] = useState<string | null>(null);

  const docs = useMemo(() => {
    return RESEARCH_DOCS.filter((doc) => {
      if (tab !== "All" && doc.type !== tab) return false;
      if (savedOnly && doc.ticker !== savedOnly) return false;
      const needle = query.trim().toLowerCase();
      if (!needle) return true;
      return [doc.ticker, doc.company, doc.title, doc.summary, doc.type].join(" ").toLowerCase().includes(needle);
    });
  }, [query, savedOnly, tab]);

  const featured = docs.filter((doc) => doc.featured);
  const rows = showAll ? docs : docs.slice(0, 5);

  const columns = useMemo<Column<ResearchDoc>[]>(
    () => [
      {
        key: "company",
        header: "Company",
        sortable: true,
        sortValue: (row) => row.company,
        render: (row) => (
          <span className="inline-flex items-center gap-2">
            <CompanyMark ticker={row.ticker} size={26} />
            <span>
              <span className="block text-white">{row.company}</span>
              <span className="text-xs text-text-secondary">{row.ticker}</span>
            </span>
          </span>
        ),
      },
      {
        key: "type",
        header: "Document Type",
        sortable: true,
        sortValue: (row) => row.type,
        render: (row) => {
          const Icon = typeIcon[row.type];
          return (
            <span className="inline-flex items-center gap-2 text-text-secondary">
              <Icon size={14} />
              {row.type}
            </span>
          );
        },
      },
      { key: "date", header: "Date", sortable: true, sortValue: (row) => row.date, render: (row) => row.date },
      {
        key: "sentiment",
        header: "Sentiment",
        sortable: true,
        sortValue: (row) => row.sentiment,
        render: (row) => <Sentiment value={row.sentiment} />,
      },
      {
        key: "status",
        header: "Status",
        render: () => <span className="rounded-full bg-gain/15 px-2 py-1 text-xs font-medium text-gain">Processed</span>,
      },
    ],
    [],
  );

  return (
    <main className="space-y-4 p-4 md:p-6">
      <PageHeader
        icon={<FileText size={26} />}
        title="Research"
        description="Explore earnings, SEC filings, news, and analyst insights across your companies."
      />
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-secondary" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search research, documents, topics, or companies..."
            aria-label="Search research"
            className={`${fieldClass} pl-9`}
          />
        </div>
        <button type="submit" className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-hover">
          Search
        </button>
      </form>
      <FilterChips
        value={tab}
        onChange={(id) => {
          setTab(id);
          setShowAll(false);
        }}
        options={[
          { id: "All", label: "All" },
          { id: "Earnings", label: "Earnings", icon: <BarChart3 size={14} /> },
          { id: "SEC Filing", label: "SEC Filings", icon: <FileText size={14} /> },
          { id: "News", label: "News", icon: <Newspaper size={14} /> },
          { id: "Analyst Report", label: "Analyst Reports", icon: <Scale size={14} /> },
        ]}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Featured Research</h2>
              <button type="button" className="text-xs text-accent" onClick={() => setShowAll(true)}>
                View All
              </button>
            </div>
            {featured.length ? (
              <div className="grid gap-3 lg:grid-cols-3">
                {featured.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setQuery(doc.ticker)}
                    className="rounded-xl border border-border bg-card p-4 text-left hover:bg-card-hover"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold">
                        <CompanyMark ticker={doc.ticker} size={22} />
                        {doc.ticker}
                      </span>
                      <Sentiment value={doc.sentiment} />
                    </div>
                    <p className="mt-3 text-sm font-medium leading-5 text-white">{doc.title}</p>
                    <p className="mt-2 text-xs leading-5 text-text-secondary">{doc.summary}</p>
                    <p className="mt-3 flex items-center gap-2 text-[11px] text-text-secondary">
                      <span>{doc.date}</span>
                      <span>·</span>
                      <span>{doc.type}</span>
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-border bg-card px-4 py-8 text-center text-sm text-text-secondary">
                No featured research in this view.
              </p>
            )}
          </section>

          <Panel>
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold">Recent Documents</h2>
              <button type="button" className="text-xs text-accent" onClick={() => setShowAll((value) => !value)}>
                {showAll ? "Show less" : "View All"}
              </button>
            </div>
            {rows.length ? (
              <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} minWidth={720} />
            ) : (
              <p className="px-4 py-10 text-center text-sm text-text-secondary">No documents match this search.</p>
            )}
          </Panel>
        </div>

        <Panel className="h-fit p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Saved Research</h2>
            <button type="button" className="text-xs text-accent" onClick={() => setSavedOnly(null)}>
              View All
            </button>
          </div>
          <ul className="space-y-3">
            {SAVED_RESEARCH.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSavedOnly(item.ticker)}
                  className={cn(
                    "flex w-full gap-3 rounded-lg p-2 text-left hover:bg-card-hover",
                    savedOnly === item.ticker && "bg-primary/15",
                  )}
                >
                  <CompanyMark ticker={item.ticker} size={28} />
                  <span>
                    <span className="block text-sm font-medium text-white">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-text-secondary">{item.note}</span>
                    <span className="mt-1 block text-[11px] text-text-secondary">{item.saved}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </main>
  );
}
