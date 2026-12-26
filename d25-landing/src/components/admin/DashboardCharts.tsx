"use client";

import React from "react";

const PALETTE = ["#00563E", "#277F53", "#4F6D5A", "#8AA997", "#C5B99B", "#152A20"];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// 1. Line Chart: Monthly Revenue & Payment Trends
export function MonthlyTrendLineChart({
  data,
}: {
  data: Array<{ label: string; revenue: number; payments: number }>;
}) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.revenue, d.payments])
  );
  const w = 540;
  const h = 210;
  const padX = 36;
  const padY = 22;
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;

  const toPoint = (idx: number, val: number) => {
    const x =
      data.length <= 1
        ? padX + usableW / 2
        : padX + (idx / (data.length - 1)) * usableW;
    const y = padY + usableH - (val / maxVal) * usableH;
    return `${x},${y}`;
  };

  const revPoints = data.map((d, i) => toPoint(i, d.revenue)).join(" ");
  const payPoints = data.map((d, i) => toPoint(i, d.payments)).join(" ");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#00563E] inline-block" /> Confirmed Revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#277F53] inline-block" /> Payments Received
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 overflow-visible">
        {[0, 0.5, 1].map((t) => {
          const y = padY + usableH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padX}
                y1={y}
                x2={w - padX}
                y2={y}
                stroke="#00563E"
                strokeOpacity="0.1"
              />
              <text
                x={0}
                y={y + 4}
                fontSize="9"
                fill="#4F6D5A"
              >
                {Math.round((maxVal * t) / 1000)}k
              </text>
            </g>
          );
        })}

        {data.length > 0 && (
          <>
            <polyline
              fill="none"
              stroke="#00563E"
              strokeWidth="2.5"
              points={revPoints}
            />
            <polyline
              fill="none"
              stroke="#277F53"
              strokeWidth="2.5"
              strokeDasharray="5 3"
              points={payPoints}
            />
            {data.map((d, i) => {
              const [rx, ry] = toPoint(i, d.revenue).split(",").map(Number);
              const [px, py] = toPoint(i, d.payments).split(",").map(Number);
              return (
                <g key={d.label}>
                  <circle cx={rx} cy={ry} r="3.5" fill="#00563E">
                    <title>{`${d.label} Revenue: ${formatInr(d.revenue)}`}</title>
                  </circle>
                  <circle cx={px} cy={py} r="3.5" fill="#277F53">
                    <title>{`${d.label} Payments: ${formatInr(d.payments)}`}</title>
                  </circle>
                  <text
                    x={rx}
                    y={h - 2}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#2B5949"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </>
        )}
      </svg>
    </div>
  );
}

// 2. Bar Chart: Monthly Leads, Conversions & Project Completions
export function MonthlyActivityBarChart({
  data,
}: {
  data: Array<{ label: string; leads: number; clients: number; completed: number }>;
}) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.leads, d.clients, d.completed])
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#00563E]" /> Leads
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#277F53]" /> Client Conversions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#8AA997]" /> Projects Completed
        </span>
      </div>
      <div className="grid grid-cols-6 gap-3 items-end h-48 pt-4">
        {data.map((d) => (
          <div key={d.label} className="flex flex-col items-center h-full justify-end">
            <div className="flex items-end gap-1 h-36 w-full justify-center">
              <div
                title={`Leads: ${d.leads}`}
                style={{ height: `${Math.max(4, (d.leads / maxVal) * 100)}%` }}
                className="w-2.5 rounded-t bg-[#00563E]"
              />
              <div
                title={`Conversions: ${d.clients}`}
                style={{ height: `${Math.max(4, (d.clients / maxVal) * 100)}%` }}
                className="w-2.5 rounded-t bg-[#277F53]"
              />
              <div
                title={`Completed: ${d.completed}`}
                style={{ height: `${Math.max(4, (d.completed / maxVal) * 100)}%` }}
                className="w-2.5 rounded-t bg-[#8AA997]"
              />
            </div>
            <span className="text-[11px] text-[#2B5949] mt-2">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3 & 4. Pie / Doughnut Chart
export function RingBreakdownChart({
  items,
  variant = "pie",
}: {
  items: Array<{ label: string; value: number }>;
  variant?: "pie" | "doughnut";
}) {
  const total = items.reduce((sum, i) => sum + i.value, 0);
  if (total === 0) {
    return (
      <p className="text-xs text-[#2B5949] py-10 text-center">
        No records match the selected filters yet.
      </p>
    );
  }

  const { stops } = items.reduce<{ stops: string[]; acc: number }>(
    (state, item, idx) => {
      const start = (state.acc / total) * 360;
      const nextAcc = state.acc + item.value;
      const end = (nextAcc / total) * 360;
      const color = PALETTE[idx % PALETTE.length];
      return {
        acc: nextAcc,
        stops: [...state.stops, `${color} ${start}deg ${end}deg`],
      };
    },
    { stops: [], acc: 0 }
  );
  const gradientStops = stops.join(", ");

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
      <div
        className="relative w-36 h-36 rounded-full shrink-0"
        style={{ background: `conic-gradient(${gradientStops})` }}
      >
        {variant === "doughnut" && (
          <div className="absolute inset-6 rounded-full bg-[#FAF3E3] flex flex-col items-center justify-center">
            <span className="font-heading text-xl font-bold text-[#00563E]">
              {total}
            </span>
            <span className="text-[10px] text-[#2B5949]">Total</span>
          </div>
        )}
      </div>

      <div className="flex-1 w-full space-y-2">
        {items.map((item, idx) => (
          <div
            key={item.label}
            className="flex items-center justify-between text-xs"
          >
            <span className="inline-flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
              />
              <span>{item.label}</span>
            </span>
            <span className="font-semibold text-[#00563E]">
              {item.value} ({Math.round((item.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// 5. Funnel Chart: Lead-to-Client Conversion Pipeline
export function ConversionFunnelChart({
  stages,
}: {
  stages: Array<{ label: string; count: number }>;
}) {
  const max = Math.max(1, ...stages.map((s) => s.count));

  return (
    <div className="space-y-2.5 py-1">
      {stages.map((stage, idx) => {
        const pct = Math.max(14, Math.round((stage.count / max) * 100));
        return (
          <div key={stage.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#00563E]">{stage.label}</span>
              <span className="font-semibold text-[#277F53]">{stage.count}</span>
            </div>
            <div className="w-full bg-[#00563E]/8 rounded-full h-5 flex justify-center overflow-hidden">
              <div
                style={{
                  width: `${pct}%`,
                  backgroundColor: PALETTE[idx % PALETTE.length],
                }}
                className="h-full rounded-full transition-all"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 6. Stacked Bar Chart: Department-wise Project Distribution
export function DepartmentStackedBarChart({
  rows,
}: {
  rows: Array<{
    department: string;
    planned: number;
    inProgress: number;
    inReview: number;
    completed: number;
    onHold: number;
  }>;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-[11px]">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#C5B99B]" /> Planned
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#277F53]" /> In Progress
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#4F6D5A]" /> In Review
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#00563E]" /> Completed
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#8AA997]" /> On Hold
        </span>
      </div>

      <div className="space-y-3">
        {rows.map((row) => {
          const total =
            row.planned +
            row.inProgress +
            row.inReview +
            row.completed +
            row.onHold;

          return (
            <div key={row.department} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#00563E]">
                  {row.department}
                </span>
                <span className="text-[#2B5949]">{total} projects</span>
              </div>
              <div className="w-full h-6 rounded-full bg-[#00563E]/10 overflow-hidden flex">
                {total > 0 && (
                  <>
                    <div
                      title={`Planned: ${row.planned}`}
                      style={{ width: `${(row.planned / total) * 100}%` }}
                      className="bg-[#C5B99B] h-full"
                    />
                    <div
                      title={`In Progress: ${row.inProgress}`}
                      style={{ width: `${(row.inProgress / total) * 100}%` }}
                      className="bg-[#277F53] h-full"
                    />
                    <div
                      title={`In Review: ${row.inReview}`}
                      style={{ width: `${(row.inReview / total) * 100}%` }}
                      className="bg-[#4F6D5A] h-full"
                    />
                    <div
                      title={`Completed: ${row.completed}`}
                      style={{ width: `${(row.completed / total) * 100}%` }}
                      className="bg-[#00563E] h-full"
                    />
                    <div
                      title={`On Hold: ${row.onHold}`}
                      style={{ width: `${(row.onHold / total) * 100}%` }}
                      className="bg-[#8AA997] h-full"
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
