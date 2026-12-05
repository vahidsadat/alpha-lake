"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Building2,
  Database,
  FileSearch,
  Home,
  Settings,
  Sparkles,
  Star,
  Workflow,
} from "lucide-react";
import { cn } from "@/utils/format";

const primary = [
  { href: "/", label: "Home", icon: Home },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/research", label: "Research", icon: FileSearch },
  { href: "/aiassistant", label: "AI Assistant", icon: Sparkles },
];

const operations = [
  { label: "Data Pipelines", icon: Workflow },
  { label: "Databricks Jobs", icon: Workflow },
  { label: "Data Sources", icon: Database },
  { label: "Settings", icon: Settings },
];

function DatabricksMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2.2 20.2 7 12 11.8 3.8 7 12 2.2Z" fill="#FF3621" />
      <path d="M12 12.8 20.2 8v5.2L12 18.2v-5.4Z" fill="#FF5F46" />
      <path d="M12 12.8 3.8 8v5.2L12 18.2v-5.4Z" fill="#E03A1F" />
    </svg>
  );
}

export default function SideBar({
  open,
  onNavigate,
}: {
  open: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  return (
    <aside
      className={cn(
        "sidebar fixed inset-y-0 left-0 z-40 flex w-[248px] shrink-0 flex-col transition-transform md:static md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="px-4 pt-4">
        <Image
          src="/AlphaLakeFinancialDataLogo.png"
          width={220}
          height={48}
          alt="AlphaLake"
          priority
          className="h-11 w-auto object-contain object-left"
        />
      </div>
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Primary">
        {primary.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-primary text-white" : "text-[#d5deea] hover:bg-white/5",
              )}
            >
              <Icon size={18} strokeWidth={1.75} />
              {item.label}
            </Link>
          );
        })}
        <p className="px-3 pt-5 pb-2 text-[11px] font-semibold tracking-[0.14em] text-text-secondary uppercase">
          Data & Operations
        </p>
        {operations.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#d5deea]"
            >
              <Icon size={18} strokeWidth={1.75} />
              {item.label}
            </div>
          );
        })}
      </nav>
      <div className="m-3 rounded-xl border border-border bg-[#071426] p-3">
        <div className="flex items-center gap-2">
          <DatabricksMark />
          <div>
            <div className="text-sm font-medium text-white">Databricks</div>
            <div className="flex items-center gap-1.5 text-xs text-gain">
              <span className="h-1.5 w-1.5 rounded-full bg-gain" />
              Connected
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-text-secondary">Workspace: alphalake</p>
        <p className="text-xs text-text-secondary">Env: prod</p>
      </div>
    </aside>
  );
}
