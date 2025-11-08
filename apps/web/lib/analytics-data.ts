import analyticsJson from "@/data/analytics.json"

export interface Invoice {
  _id: string
  name: string
  status: string
  createdAt: string
  extractedData: {
    llmData: {
      vendor: {
        value: {
          vendorName: {
            value: string
          }
        }
      }
      summary: {
        value: {
          invoiceTotal: {
            value: number
          }
        }
      }
      invoice: {
        value: {
          invoiceId: {
            value: string
          }
          invoiceDate: {
            value: string
          }
        }
      }
    }
  }
}

export function getInvoicesForTable() {
  return analyticsJson.map((invoice: Invoice) => ({
    id: invoice.extractedData?.llmData?.invoice?.value?.invoiceId?.value || invoice._id,
    vendor: invoice.extractedData?.llmData?.vendor?.value?.vendorName?.value || "Unknown Vendor",
    date:
      invoice.extractedData?.llmData?.invoice?.value?.invoiceDate?.value ||
      new Date(invoice.createdAt).toISOString().split("T")[0],
    amount: Math.abs(invoice.extractedData?.llmData?.summary?.value?.invoiceTotal?.value || 0),
    status: invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1),
  }))
}

export function calculateStats() {
  const invoices = getInvoicesForTable()

  const totalSpend = invoices.reduce((sum, inv) => sum + inv.amount, 0)
  const invoiceCount = invoices.length
  const avgInvoiceValue = invoiceCount > 0 ? totalSpend / invoiceCount : 0

  return {
    totalSpend,
    invoiceCount,
    documentsUploaded: analyticsJson.length,
    avgInvoiceValue,
  }
}

export function getVendorSpend() {
  const invoices = getInvoicesForTable()
  const vendorMap = new Map<string, number>()

  invoices.forEach((inv) => {
    const current = vendorMap.get(inv.vendor) || 0
    vendorMap.set(inv.vendor, current + inv.amount)
  })

  return Array.from(vendorMap.entries())
    .map(([vendor, spend]) => ({ vendor, spend }))
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 5)
}

export function getInvoiceTrendData() {
  const invoices = getInvoicesForTable()
  const monthMap = new Map<string, { volume: number; value: number }>()

  invoices.forEach((inv) => {
    const date = new Date(inv.date)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

    const current = monthMap.get(monthKey) || { volume: 0, value: 0 }
    monthMap.set(monthKey, {
      volume: current.volume + 1,
      value: current.value + inv.amount,
    })
  })

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  return Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([monthKey, data]) => {
      const [, month] = monthKey.split("-")
      return {
        month: monthNames[Number.parseInt(month) - 1],
        volume: data.volume,
        value: Math.round(data.value),
      }
    })
}

export function getSpendByCategory() {
  // Map vendors to categories based on common patterns
  const categoryMap: Record<string, string> = {
    software: "Software",
    cloud: "Software",
    tech: "Technology",
    hardware: "Hardware",
    service: "Services",
    supply: "Supplies",
  }

  const invoices = getInvoicesForTable()
  const categorySpend = new Map<string, number>()

  invoices.forEach((inv) => {
    let category = "Other"
    const vendorLower = inv.vendor.toLowerCase()

    for (const [key, value] of Object.entries(categoryMap)) {
      if (vendorLower.includes(key)) {
        category = value
        break
      }
    }

    const current = categorySpend.get(category) || 0
    categorySpend.set(category, current + inv.amount)
  })

  const total = Array.from(categorySpend.values()).reduce((a, b) => a + b, 0)

  return Array.from(categorySpend.entries()).map(([name, value]) => ({
    name,
    value: Math.round((value / total) * 100),
  }))
}
