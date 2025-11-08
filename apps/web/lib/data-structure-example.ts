// Data structure guide for your real data
// Replace mock data in components with your actual API calls using these structures

export interface StatsData {
  totalSpend: number
  invoicesProcessed: number
  documentsUploaded: number
  averageInvoiceValue: number
  spendTrend: number // percentage change
  invoicesTrend: number
  documentsTrend: number
  averageTrend: number
}

export interface InvoiceVolumeData {
  date: string // "Jan 1", "Jan 2", etc
  volume: number // invoice count
  value: number // total invoice value
}

export interface VendorSpendData {
  name: string // vendor name
  amount: number // spend amount
}

export interface CategorySpendData {
  category: string // category name
  value: number // spend amount
  percentage?: number // calculated percentage
}

export interface CashOutflowData {
  month: string // "Jan", "Feb", etc
  amount: number // forecasted amount
}

export interface Invoice {
  id: string
  vendor: string
  date: string
  invoiceNumber: string
  amount: number
  status: "pending" | "approved" | "paid" | "rejected"
}

// Example API call structure (use in your route handlers)
/*
export async function getStatsData(): Promise<StatsData> {
  const response = await fetch('your-api-endpoint/stats')
  return response.json()
}

export async function getInvoiceVolumeData(): Promise<InvoiceVolumeData[]> {
  const response = await fetch('your-api-endpoint/invoice-volume')
  return response.json()
}

export async function getInvoices(): Promise<Invoice[]> {
  const response = await fetch('your-api-endpoint/invoices')
  return response.json()
}
*/
