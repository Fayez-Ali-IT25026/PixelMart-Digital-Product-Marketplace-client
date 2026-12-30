"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartEmptyState, ChartPanel } from "@/components/features/admin/charts/chart-panel"
import type { UserRegistrationPoint } from "@/lib/admin/types"
import { CHART_COLORS } from "@/lib/chart-palette"

type UserRegistrationsChartProps = {
  data: UserRegistrationPoint[]
  className?: string
}

export function UserRegistrationsChart({
  data,
  className,
}: UserRegistrationsChartProps) {
  const empty = data.length === 0 || data.every((point) => point.users === 0)

  return (
    <ChartPanel
      title="User registrations"
      description="New accounts over time"
      className={className}
    >
      {empty ? (
        <ChartEmptyState message="Registration trends will appear here once user data is available." />
      ) : (
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 300, height: 256 }}
          >
            <LineChart data={data} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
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
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={42}
                tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
              />
              <Tooltip
                cursor={{ stroke: CHART_COLORS.grid }}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${CHART_COLORS.grid}`,
                  fontSize: 12,
                  boxShadow: "0 10px 30px -12px rgba(22, 21, 15, 0.25)",
                }}
                labelStyle={{ fontWeight: 600, color: CHART_COLORS.ink, marginBottom: 4 }}
              />
              <Line
                type="monotone"
                dataKey="users"
                name="New users"
                stroke={CHART_COLORS.brand}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartPanel>
  )
}
