"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, DollarSign, FileText, Upload, TrendingUp } from "lucide-react"
import { useMemo } from "react"
import { calculateStats } from "@/lib/analytics-data"

export function StatsCards() {
  const stats = useMemo(() => {
    const data = calculateStats()
    return [
      {
        title: "Total Spend",
        value: `$${(data.totalSpend / 1000).toFixed(1)}k`,
        change: "+12.5%",
        icon: DollarSign,
        color: "bg-blue-500/10 text-blue-600",
      },
      {
        title: "Invoices Processed",
        value: data.invoiceCount.toString(),
        change: "+8.2%",
        icon: FileText,
        color: "bg-purple-500/10 text-purple-600",
      },
      {
        title: "Documents Uploaded",
        value: data.documentsUploaded.toString(),
        change: "+15.3%",
        icon: Upload,
        color: "bg-green-500/10 text-green-600",
      },
      {
        title: "Average Invoice Value",
        value: `$${data.avgInvoiceValue.toFixed(2)}`,
        change: "+3.1%",
        icon: TrendingUp,
        color: "bg-orange-500/10 text-orange-600",
      },
    ]
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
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
