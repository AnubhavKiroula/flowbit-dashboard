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
            {payload[0].name}: {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.25)" />
        <XAxis type="number" stroke="rgba(100,116,139,.9)" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,.4)' }} />
        <YAxis type="category" dataKey="vendor" width={120} stroke="rgba(100,116,139,.9)" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,.4)' }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="spend" fill="#A5B4FC" radius={[4,4,4,4]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  )
}
