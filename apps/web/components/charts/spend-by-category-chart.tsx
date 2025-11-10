"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import { useEffect, useState } from "react"

interface CategoryData {
  name: string
  amount: number
  percent: number
}

const COLORS = [
  "#4F46E5", // indigo-600
  "#10B981", // emerald-500
  "#F59E0B", // amber-500
  "#6366F1", // indigo-500
  "#06B6D4", // cyan-500
]

const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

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
        setData([])
      } finally {
        setLoading(false)
      }
    }

    fetchCategoryData()
  }, [])

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border rounded-md p-3 shadow-lg">
          <p className="font-semibold text-sm">{payload[0].payload.name}</p>
          <p style={{ color: payload[0].color }} className="text-sm">
            {eur.format(payload[0].payload.amount)} ({payload[0].payload.percent}%)
          </p>
        </div>
      )
    }
    return null
  }

  const total = data.reduce((a, b) => a + (b.amount || 0), 0)

  return (
    <div className="flex flex-col gap-4">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            startAngle={90}
            endAngle={-270}
            paddingAngle={2}
            dataKey="percent"
            nameKey="name"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend with amounts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-muted-foreground">{d.name}</span>
            </div>
            <span className="font-medium">{eur.format(d.amount)}{total ? '' : ''}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
