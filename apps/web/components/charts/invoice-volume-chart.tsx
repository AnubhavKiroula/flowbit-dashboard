"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { useEffect, useState } from "react"

interface TrendData {
  month: string
  volume: number
  value: number
}

export function InvoiceVolumeChart() {
  const [data, setData] = useState<TrendData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTrendData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/invoice-trends`)
        if (!response.ok) throw new Error('Failed to fetch invoice trends')
        const fetchedData = await response.json()
        setData(fetchedData)
      } catch (error) {
        console.error('Error fetching invoice trends:', error)
        // Fallback to mock data if fetch fails
        setData([
          { month: "Jan", volume: 10, value: 15000 },
          { month: "Feb", volume: 15, value: 22000 },
          { month: "Mar", volume: 12, value: 18000 },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchTrendData()
  }, [])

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
