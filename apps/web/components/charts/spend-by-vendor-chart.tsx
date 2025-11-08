"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { useMemo } from "react"
import { getVendorSpend } from "@/lib/analytics-data"

export function SpendByVendorChart() {
  const data = useMemo(() => getVendorSpend(), [])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border rounded-md p-3 shadow-lg">
          <p className="font-semibold text-sm">{payload[0].payload.vendor}</p>
          <p style={{ color: payload[0].color }} className="text-sm">
            {payload[0].name}: ${payload[0].value.toLocaleString()}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" />
        <YAxis type="category" dataKey="vendor" width={100} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="spend" fill="hsl(var(--chart-3))" />
      </BarChart>
    </ResponsiveContainer>
  )
}
