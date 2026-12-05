import type { ReactNode } from "react";

export default function StatCard({
  label,
  value,
  delta,
  positive,
  hint,
  icon,
  extra,
}: {
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
  hint?: string;
  icon?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <article className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3.5">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          {icon}
          <span>{label}</span>
        </div>
        <div className="mt-2 truncate text-xl font-semibold tracking-tight text-white">{value}</div>
        {delta ? (
          <div className={`mt-1 text-sm font-medium ${positive ? "text-gain" : "text-loss"}`}>{delta}</div>
        ) : null}
        {hint ? <p className="mt-1 text-xs text-text-secondary">{hint}</p> : null}
      </div>
      {extra ? <div className="shrink-0">{extra}</div> : null}
    </article>
  );
}
