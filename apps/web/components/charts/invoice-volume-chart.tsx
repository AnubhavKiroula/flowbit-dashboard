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
              {entry.name}: {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(entry.value)}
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
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.25)" />
        <XAxis dataKey="month" stroke="rgba(100,116,139,.9)" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,.4)' }} />
        <YAxis stroke="rgba(100,116,139,.9)" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,.4)' }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: 'rgba(71,85,105,.9)' }} />
        <Line
          type="monotone"
          dataKey="volume"
          stroke="#6366F1"
          name="Invoice Count"
          strokeWidth={3}
          dot={{ fill: "#6366F1", r: 4, strokeWidth: 2, stroke: "white" }}
          activeDot={{ r: 6 }}
          isAnimationActive={true}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke="#10B981"
          name="Total Value (€)"
          strokeWidth={3}
          dot={{ fill: "#10B981", r: 4, strokeWidth: 2, stroke: "white" }}
          activeDot={{ r: 6 }}
          isAnimationActive={true}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
