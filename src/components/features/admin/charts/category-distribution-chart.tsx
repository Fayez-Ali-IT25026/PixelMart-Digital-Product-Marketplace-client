"use client"

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

import { ChartEmptyState, ChartPanel } from "@/components/features/admin/charts/chart-panel"
import type { CategoryDistributionPoint } from "@/lib/admin/types"
import { CATEGORY_COLORS, CHART_COLORS } from "@/lib/chart-palette"

type CategoryDistributionChartProps = {
  data: CategoryDistributionPoint[]
  className?: string
}

export function CategoryDistributionChart({
  data,
  className,
}: CategoryDistributionChartProps) {
  return (
    <ChartPanel
      title="Product categories"
      description="How listings are distributed"
      className={className}
    >
      {data.length === 0 ? (
        <ChartEmptyState message="Category distribution will appear here once product data is available." />
      ) : (
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 300, height: 256 }}
          >
            <PieChart>
              <Tooltip
                formatter={(value, name) => [`${Number(value)} products`, name]}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${CHART_COLORS.grid}`,
                  fontSize: 12,
                  boxShadow: "0 10px 30px -12px rgba(22, 21, 15, 0.25)",
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
              <Pie
                data={data}
                dataKey="products"
                nameKey="category"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={2}
                strokeWidth={2}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartPanel>
  )
}
