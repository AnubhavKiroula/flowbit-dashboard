"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, DollarSign, FileText, Upload, TrendingUp } from "lucide-react"
import { useEffect, useState } from "react"

interface StatsData {
  totalSpend: number
  invoicesProcessed: number
  documentsUploaded: number
  averageInvoiceValue: number
}

export function StatsCards() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/stats`)
        if (!response.ok) throw new Error('Failed to fetch stats')
        const data = await response.json()
        setStats(data)
      } catch (error) {
        console.error('Error fetching stats:', error)
        // Fallback to mock data if fetch fails
        setStats({
          totalSpend: 24580.5,
          invoicesProcessed: 1284,
          documentsUploaded: 856,
          averageInvoiceValue: 191.25,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Loading...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) return null

  const statItems = [
    {
      title: "Total Spend",
      value: `$${(stats.totalSpend / 1000).toFixed(1)}k`,
      change: "+12.5%",
      icon: DollarSign,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Invoices Processed",
      value: stats.invoicesProcessed.toString(),
      change: "+8.2%",
      icon: FileText,
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Documents Uploaded",
      value: stats.documentsUploaded.toString(),
      change: "+15.3%",
      icon: Upload,
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Average Invoice Value",
      value: `$${stats.averageInvoiceValue.toFixed(2)}`,
      change: "+3.1%",
      icon: TrendingUp,
      color: "bg-orange-500/10 text-orange-600",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3 text-green-600" />
                {stat.change}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
