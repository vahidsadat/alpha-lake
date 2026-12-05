"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

export type Slice = { name: string; value: number; color: string };

export default function AllocationDonut({
  slices,
  centerValue,
  centerLabel,
}: {
  slices: Slice[];
  centerValue: string;
  centerLabel: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="transparent"
            >
              {slices.map((slice) => (
                <Cell key={slice.name} fill={slice.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-sm font-semibold text-white">{centerValue}</span>
          <span className="text-[11px] text-text-secondary">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-2.5 sm:max-w-[220px]">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center justify-between gap-4 text-sm">
            <span className="flex items-center gap-2 text-text-secondary">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: slice.color }} />
              {slice.name}
            </span>
            <span className="text-white">{slice.value.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
