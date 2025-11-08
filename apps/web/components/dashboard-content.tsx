"use client"

import { StatsCards } from "@/components/stats-cards"
import { ChartsGrid } from "@/components/charts-grid"
import { InvoicesTable } from "@/components/invoices-table"

export function DashboardContent() {
  return (
    <div className="p-6 space-y-6">
      {/* Stats Cards */}
      <StatsCards />

      {/* Charts Grid */}
      <ChartsGrid />

      {/* Invoices Table */}
      <InvoicesTable />
    </div>
  )
}
