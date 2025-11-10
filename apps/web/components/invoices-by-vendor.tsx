"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useEffect, useState } from "react"

interface Row { vendor: string; count: number; spend: number }

const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

export function InvoicesByVendor() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const run = async () => {
      try {
        const r = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/vendors/top10`)
        if (!r.ok) throw new Error('Failed to fetch vendors')
        const data = await r.json()
        setRows(data)
      } catch (e) {
        console.error(e)
        setRows([])
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoices by Vendor</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div>Loading…</div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted">
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right"># Invoices</TableHead>
                  <TableHead className="text-right">Net Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.vendor}>
                    <TableCell className="font-medium">{r.vendor}</TableCell>
                    <TableCell className="text-right">{r.count ?? 0}</TableCell>
                    <TableCell className="text-right">{eur.format(r.spend ?? 0)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
