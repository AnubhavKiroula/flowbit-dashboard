import { prisma } from '../prisma/client';
import { endOfMonth, startOfMonth } from '../utils/helpers';
import { Request, Response } from 'express';

export async function getStats(_req: Request, res: Response) {
  const [invoiceCount, totalSpendAgg, avgAgg] = await Promise.all([
    prisma.invoice.count(),
    prisma.invoice.aggregate({ _sum: { amount: true } }),
    prisma.invoice.aggregate({ _avg: { amount: true } }),
  ]);

  // "uploads" proxy: total invoices (can adapt if uploads entity exists)
  const uploads = invoiceCount;

  res.json({
    spend: Number(totalSpendAgg._sum.amount || 0),
    invoices: invoiceCount,
    uploads,
    avgValue: Number(avgAgg._avg.amount || 0),
  });
}

export async function getInvoiceTrends(req: Request, res: Response) {
  const months = parseInt((req.query.months as string) || '12');
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const rows = await prisma.$queryRawUnsafe<Array<{ ym: string; invoice_count: number; total_spend: number }>>(`
    SELECT to_char(date_trunc('month', "issue_date"), 'YYYY-MM') as ym,
           COUNT(*) as invoice_count,
           COALESCE(SUM("amount"),0) as total_spend
    FROM "invoices"
    WHERE "issue_date" >= $1
    GROUP BY 1
    ORDER BY 1 ASC
  `, from);

  res.json(rows);
}

export async function getTopVendors(_req: Request, res: Response) {
  const rows = await prisma.$queryRawUnsafe<Array<{ vendor_id: number; name: string; total_spend: number }>>(`
    SELECT v.id as vendor_id, v.name, COALESCE(SUM(i.amount),0) as total_spend
    FROM vendors v
    LEFT JOIN invoices i ON i.vendor_id = v.id
    GROUP BY v.id, v.name
    ORDER BY total_spend DESC
    LIMIT 10
  `);
  res.json(rows);
}

export async function getCategorySpend(_req: Request, res: Response) {
  const rows = await prisma.$queryRawUnsafe<Array<{ category: string; total_spend: number }>>(`
    SELECT COALESCE(category,'Uncategorized') as category,
           COALESCE(SUM(amount),0) as total_spend
    FROM invoices
    GROUP BY 1
    ORDER BY total_spend DESC
  `);
  res.json(rows);
}

export async function getCashOutflow(req: Request, res: Response) {
  const months = parseInt((req.query.months as string) || '6');
  const now = new Date();
  const data: Array<{ ym: string; projected_outflow: number; paid: number }> = [];

  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const s = startOfMonth(d);
    const e = endOfMonth(d);

    const [projectedAgg, paidAgg] = await Promise.all([
      prisma.invoice.aggregate({
        where: { dueDate: { gte: s, lte: e }, status: { in: ['PENDING', 'OVERDUE'] as any } },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { paymentDate: { gte: s, lte: e } },
        _sum: { amountPaid: true },
      }),
    ]);

    data.push({
      ym: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      projected_outflow: Number(projectedAgg._sum.amount || 0),
      paid: Number(paidAgg._sum.amountPaid || 0),
    });
  }

  res.json(data);
}