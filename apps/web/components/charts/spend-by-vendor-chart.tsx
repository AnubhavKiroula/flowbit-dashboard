"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { useEffect, useState } from "react"

interface VendorData {
  vendor: string
  spend: number
}

export function SpendByVendorChart() {
  const [data, setData] = useState<VendorData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/vendors/top10`)
        if (!response.ok) throw new Error('Failed to fetch vendor spend')
        const fetchedData = await response.json()
        setData(fetchedData)
      } catch (error) {
        console.error('Error fetching vendor spend:', error)
        // Fallback to mock data if fetch fails
        setData([
          { vendor: "Acme Corp", spend: 15000 },
          { vendor: "Tech Solutions", spend: 12000 },
          { vendor: "Global Supplies", spend: 10000 },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchVendorData()
  }, [])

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
