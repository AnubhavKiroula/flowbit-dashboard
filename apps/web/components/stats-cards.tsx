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
const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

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
        // Fallback to mock data if fetch fails (minimal)
        setStats({
          totalSpend: 0,
          invoicesProcessed: 0,
          documentsUploaded: 0,
          averageInvoiceValue: 0,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statsCards = stats ? [
    {
      title: "Total Spend",
      subtitle: "(YTD)",
      value: eur.format(stats.totalSpend || 0),
      change: "+12.5%",
      icon: DollarSign,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Total Invoices Processed",
      value: `${stats.invoicesProcessed ?? 0}`,
      change: "+8.2%",
      icon: FileText,
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Documents Uploaded",
      subtitle: "This Month",
      value: `${stats.documentsUploaded ?? 0}`,
      change: "+15.3%",
      icon: Upload,
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Average Invoice Value",
      value: eur.format(stats.averageInvoiceValue || 0),
      change: "+3.1%",
      icon: TrendingUp,
      color: "bg-orange-500/10 text-orange-600",
    },
  ] : []

  if (loading) {
    return <div>Loading stats...</div>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statsCards.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <span>{stat.title}</span>
                {('subtitle' in stat) && (stat as any).subtitle ? (
                  <span className="text-[10px] text-muted-foreground">{(stat as any).subtitle}</span>
                ) : null}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                {stat.change}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
