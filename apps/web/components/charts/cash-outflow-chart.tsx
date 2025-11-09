"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { useEffect, useState } from "react"

interface OutflowData {
  week: string
  forecast: number
  actual: number | null
}

export function CashOutflowChart() {
  const [data, setData] = useState<OutflowData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOutflowData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/cash-outflow`)
        if (!response.ok) throw new Error('Failed to fetch cash outflow')
        const fetchedData = await response.json()
        setData(fetchedData)
      } catch (error) {
        console.error('Error fetching cash outflow:', error)
        // Fallback to mock data if fetch fails
        setData([
          { week: "Week 1", forecast: 12000, actual: 11500 },
          { week: "Week 2", forecast: 15000, actual: 14800 },
          { week: "Week 3", forecast: 18000, actual: 17200 },
          { week: "Week 4", forecast: 14000, actual: null },
          { week: "Week 5", forecast: 16000, actual: null },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchOutflowData()
  }, [])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-md p-3 shadow-lg">
          <p className="text-card-foreground font-semibold text-sm">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: ${entry.value?.toLocaleString()}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return <div>Loading chart...</div>
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.2} />
        <XAxis dataKey="week" stroke="currentColor" />
        <YAxis stroke="currentColor" />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        <Bar dataKey="forecast" fill="hsl(var(--chart-4))" name="Forecasted" />
        <Bar dataKey="actual" fill="hsl(var(--chart-1))" name="Actual" />
      </BarChart>
    </ResponsiveContainer>
  )
}
