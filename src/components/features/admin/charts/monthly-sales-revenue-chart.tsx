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

import { ChartEmptyState, ChartPanel } from "@/components/features/admin/charts/chart-panel"
import type { MonthlySalesRevenuePoint } from "@/lib/admin/types"
import { CHART_COLORS } from "@/lib/chart-palette"
import { formatPrice } from "@/lib/utils"

type MonthlySalesRevenueChartProps = {
  data: MonthlySalesRevenuePoint[]
  className?: string
}

export function MonthlySalesRevenueChart({
  data,
  className,
}: MonthlySalesRevenueChartProps) {
  // Real months with no transactions are all zeros - show an empty state.
  const empty =
    data.length === 0 ||
    data.every((point) => point.sales === 0 && point.revenue === 0)

  return (
    <ChartPanel
      title="Monthly sales & revenue"
      description="Order volume and verified revenue, in Taka"
      className={className}
    >
      {empty ? (
        <ChartEmptyState message="Sales and revenue will appear here once order and payment data is available." />
      ) : (
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 300, height: 256 }}
          >
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -6, bottom: 0 }}>
              <defs>
                <linearGradient id="admin-sales-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.brand} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={CHART_COLORS.brand} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="admin-revenue-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.ink} stopOpacity={0.12} />
                  <stop offset="100%" stopColor={CHART_COLORS.ink} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 6"
                stroke={CHART_COLORS.grid}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                dy={8}
                tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={42}
                tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
                tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`}
              />
              <Tooltip
                cursor={{ stroke: CHART_COLORS.grid }}
                formatter={(value) => formatPrice(Number(value))}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${CHART_COLORS.grid}`,
                  fontSize: 12,
                  boxShadow: "0 10px 30px -12px rgba(22, 21, 15, 0.25)",
                }}
                labelStyle={{ fontWeight: 600, color: CHART_COLORS.ink, marginBottom: 4 }}
              />
              <Area
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke={CHART_COLORS.brand}
                strokeWidth={2}
                fill="url(#admin-sales-fill)"
                activeDot={{ r: 4 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke={CHART_COLORS.ink}
                strokeWidth={2}
                fill="url(#admin-revenue-fill)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartPanel>
  )
}
