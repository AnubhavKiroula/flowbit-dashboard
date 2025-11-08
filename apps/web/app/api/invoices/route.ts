import { NextResponse } from "next/server"

export async function GET() {
  // Mock data - replace with actual API calls
  const invoices = [
    { id: "INV-001", vendor: "Acme Corp", date: "2024-01-15", amount: 2500, status: "Paid" },
    { id: "INV-002", vendor: "Tech Solutions", date: "2024-01-14", amount: 1800, status: "Pending" },
    { id: "INV-003", vendor: "Global Supplies", date: "2024-01-13", amount: 950, status: "Paid" },
    { id: "INV-004", vendor: "Office Goods", date: "2024-01-12", amount: 3200, status: "Overdue" },
    { id: "INV-005", vendor: "Cloud Services", date: "2024-01-11", amount: 5000, status: "Paid" },
  ]

  return NextResponse.json(invoices)
}
