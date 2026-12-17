"use client"

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { CHART_COLORS } from "@/lib/chart-palette"
import type { MonthlyPerformancePoint } from "@/lib/data/seller-overview-data"
import { cn, formatPrice } from "@/lib/utils"

const { brand: BRAND, ink: INK, grid: GRID, muted: MUTED } = CHART_COLORS

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}

export function SalesEarningsChart({
  data,
  className,
}: {
  data: MonthlyPerformancePoint[]
  className?: string
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border border-border/70 bg-card p-5 sm:p-6",
        className
      )}
      aria-label="Monthly sales and earnings chart"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold tracking-tight text-ink">
            Sales &amp; earnings
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Monthly performance, in Taka
          </p>
        </div>
        <div className="flex items-center gap-4">
          <LegendDot color={BRAND} label="Sales" />
          <LegendDot color={INK} label="Earnings" />
        </div>
      </header>

      <div className="mt-6 h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -6, bottom: 0 }}>
            <defs>
              <linearGradient id="seller-sales-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={BRAND} stopOpacity={0.22} />
                <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="seller-earnings-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={INK} stopOpacity={0.12} />
                <stop offset="100%" stopColor={INK} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 6" stroke={GRID} vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              dy={8}
              tick={{ fontSize: 11, fill: MUTED }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={42}
              tick={{ fontSize: 11, fill: MUTED }}
              tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`}
            />
            <Tooltip
              cursor={{ stroke: GRID }}
              formatter={(value) => formatPrice(Number(value))}
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${GRID}`,
                fontSize: 12,
                boxShadow: "0 10px 30px -12px rgba(22, 21, 15, 0.25)",
              }}
              labelStyle={{ fontWeight: 600, color: INK, marginBottom: 4 }}
            />
            <Area
              type="monotone"
              dataKey="sales"
              name="Sales"
              stroke={BRAND}
              strokeWidth={2}
              fill="url(#seller-sales-fill)"
              activeDot={{ r: 4 }}
            />
            <Area
              type="monotone"
              dataKey="earnings"
              name="Earnings"
              stroke={INK}
              strokeWidth={2}
              fill="url(#seller-earnings-fill)"
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
