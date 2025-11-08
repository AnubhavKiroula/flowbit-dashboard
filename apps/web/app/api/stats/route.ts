import { NextResponse } from "next/server"

export async function GET() {
  // Mock data - replace with actual API calls
  const stats = {
    totalSpend: 24580.5,
    invoicesProcessed: 1284,
    documentsUploaded: 856,
    averageInvoiceValue: 191.25,
  }

  return NextResponse.json(stats)
}
