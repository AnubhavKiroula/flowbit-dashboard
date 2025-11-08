"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { InvoiceVolumeChart } from "@/components/charts/invoice-volume-chart"
import { SpendByVendorChart } from "@/components/charts/spend-by-vendor-chart"
import { SpendByCategoryChart } from "@/components/charts/spend-by-category-chart"
import { CashOutflowChart } from "@/components/charts/cash-outflow-chart"

export function ChartsGrid() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invoice Volume & Value Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <InvoiceVolumeChart />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Spend by Vendor</CardTitle>
        </CardHeader>
        <CardContent>
          <SpendByVendorChart />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Spend by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <SpendByCategoryChart />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cash Outflow Forecast</CardTitle>
        </CardHeader>
        <CardContent>
          <CashOutflowChart />
        </CardContent>
      </Card>
    </div>
  )
}
