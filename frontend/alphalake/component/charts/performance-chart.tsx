"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SeriesPoint } from "@/data/placeholder";

type DotProps = {
  cx?: number;
  cy?: number;
  index?: number;
  stroke?: string;
  payload?: SeriesPoint;
  dataKey?: string | number;
};

function TerminalDot({
  cx,
  cy,
  index,
  stroke,
  payload,
  dataKey,
  length,
}: DotProps & { length: number }) {
  if (cx == null || cy == null || index !== length - 1 || !payload || dataKey == null) {
    return null;
  }
  const raw = payload[dataKey as keyof SeriesPoint];
  const value = typeof raw === "number" ? raw : 0;
  const text = `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  return (
    <g>
      <circle cx={cx} cy={cy} r={4} fill={stroke} />
      <rect x={cx + 8} y={cy - 10} width={62} height={18} rx={6} fill={stroke} />
      <text x={cx + 39} y={cy + 3} textAnchor="middle" fill="#fff" fontSize="10">
        {text}
      </text>
    </g>
  );
}

export default function PerformanceChart({ data }: { data: SeriesPoint[] }) {
  const rawId = useId().replace(/:/g, "");
  const portfolioFill = `port-${rawId}`;
  const benchmarkFill = `bench-${rawId}`;
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 16, right: 78, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={portfolioFill} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id={benchmarkFill} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1B2C44" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#8ea0b8", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fill: "#8ea0b8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
            width={48}
            domain={["auto", "auto"]}
          />
          <Tooltip
            formatter={(value, name) => [
              `${Number(value) > 0 ? "+" : ""}${Number(value).toFixed(2)}%`,
              name === "portfolio" ? "My Portfolio" : "S&P 500",
            ]}
            contentStyle={{ background: "#08182E", border: "1px solid #243650", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "#fff" }}
          />
          <Area
            type="monotone"
            dataKey="benchmark"
            stroke="#8B5CF6"
            fill={`url(#${benchmarkFill})`}
            strokeWidth={2}
            dot={(props) => <TerminalDot {...props} length={data.length} />}
            activeDot={{ r: 4 }}
          />
          <Area
            type="monotone"
            dataKey="portfolio"
            stroke="#3B82F6"
            fill={`url(#${portfolioFill})`}
            strokeWidth={2.4}
            dot={(props) => <TerminalDot {...props} length={data.length} />}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
