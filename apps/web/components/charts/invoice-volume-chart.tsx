"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { useMemo } from "react"
import { getInvoiceTrendData } from "@/lib/analytics-data"

export function InvoiceVolumeChart() {
  const data = useMemo(() => getInvoiceTrendData(), [])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border rounded-md p-3 shadow-lg">
          <p className="font-semibold text-sm">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: ${entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Line
          type="natural"
          dataKey="volume"
          stroke="hsl(var(--chart-1))"
          name="Invoice Count"
          strokeWidth={3.5}
          dot={{ fill: "hsl(var(--chart-1))", r: 6, strokeWidth: 2.5, stroke: "white" }}
          activeDot={{ r: 8 }}
          isAnimationActive={true}
        />
        <Line
          type="natural"
          dataKey="value"
          stroke="hsl(var(--chart-2))"
          name="Total Value ($)"
          strokeWidth={3.5}
          dot={{ fill: "hsl(var(--chart-2))", r: 6, strokeWidth: 2.5, stroke: "white" }}
          activeDot={{ r: 8 }}
          isAnimationActive={true}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
