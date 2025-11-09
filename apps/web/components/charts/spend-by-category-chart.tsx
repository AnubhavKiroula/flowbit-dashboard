"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import { useEffect, useState } from "react"

interface CategoryData {
  name: string
  value: number
}

export function SpendByCategoryChart() {
  const [data, setData] = useState<CategoryData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/category-spend`)
        if (!response.ok) throw new Error('Failed to fetch category spend')
        const fetchedData = await response.json()
        setData(fetchedData)
      } catch (error) {
        console.error('Error fetching category spend:', error)
        // Fallback to mock data if fetch fails
        setData([
          { name: "Software", value: 40 },
          { name: "Hardware", value: 30 },
          { name: "Services", value: 20 },
          { name: "Other", value: 10 },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchCategoryData()
  }, [])

  const COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ]

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border rounded-md p-3 shadow-lg">
          <p className="font-semibold text-sm">{payload[0].payload.name}</p>
          <p style={{ color: payload[0].color }} className="text-sm">
            {payload[0].payload.value}%
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, value }) => `${name} ${value}%`}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  )
}
