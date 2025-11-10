import { prisma } from '../prisma/client';
import { endOfMonth, startOfMonth } from '../utils/helpers';
import { Request, Response } from 'express';

export async function getStats(_req: Request, res: Response) {
  const now = new Date();
  const ytdStart = new Date(now.getFullYear(), 0, 1);

  const [ytdCount, ytdSum, ytdAvg] = await Promise.all([
    prisma.invoice.count({ where: { issueDate: { gte: ytdStart, lte: now } } }),
    prisma.invoice.aggregate({ where: { issueDate: { gte: ytdStart, lte: now } }, _sum: { amount: true } }),
    prisma.invoice.aggregate({ where: { issueDate: { gte: ytdStart, lte: now } }, _avg: { amount: true } }),
  ]);

  // Proxy for uploads until a dedicated table exists.
  const uploads = ytdCount;

  const payload = {
    // Frontend-expected keys (YTD)
    totalSpend: Number(ytdSum._sum.amount || 0),
    invoicesProcessed: ytdCount,
    documentsUploaded: uploads,
    averageInvoiceValue: Number(ytdAvg._avg.amount || 0),
    // Back-compat keys (if any external client uses them)
    spend: Number(ytdSum._sum.amount || 0),
    invoices: ytdCount,
    uploads,
    avgValue: Number(ytdAvg._avg.amount || 0),
  };

  res.json(payload);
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

  const mapped = rows.map(r => ({
    month: r.ym,
    volume: Number(r.invoice_count || 0),
    value: Number(r.total_spend || 0),
  }));
  res.json(mapped);
}

export async function getTopVendors(_req: Request, res: Response) {
  const rows = await prisma.$queryRawUnsafe<Array<{ vendor_id: number; name: string; total_spend: number; invoice_count: number }>>(`
    SELECT v.id as vendor_id,
           v.name,
           COALESCE(SUM(i.amount),0) as total_spend,
           COUNT(i.id) as invoice_count
    FROM vendors v
    LEFT JOIN invoices i ON i.vendor_id = v.id
    GROUP BY v.id, v.name
    ORDER BY total_spend DESC
    LIMIT 10
  `);
  const mapped = rows.map(r => ({ vendor: r.name, spend: Number(r.total_spend || 0), count: Number(r.invoice_count || 0) }));
  res.json(mapped);
}

export async function getCategorySpend(_req: Request, res: Response) {
  const rows = await prisma.$queryRawUnsafe<Array<{ category: string; total_spend: number }>>(`
    SELECT COALESCE(category,'Uncategorized') as category,
           COALESCE(SUM(amount),0) as total_spend
    FROM invoices
    GROUP BY 1
    ORDER BY total_spend DESC
  `);
  const total = rows.reduce((acc, r) => acc + Number(r.total_spend || 0), 0) || 1;
  const mapped = rows.map(r => ({
    name: r.category,
    amount: Number(r.total_spend || 0),
    percent: Math.round((Number(r.total_spend || 0) / total) * 100),
  }));
  res.json(mapped);
}

export async function getCashOutflow(req: Request, res: Response) {
  const monthsFuture = parseInt((req.query.monthsFuture as string) || '3');
  const monthsPast = parseInt((req.query.monthsPast as string) || '3');
  const now = new Date();
  const data: Array<{ week: string; forecast: number; actual: number | null }> = [];

  for (let i = -monthsPast; i < monthsFuture; i++) {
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
      week: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      forecast: Number(projectedAgg._sum.amount || 0),
      actual: Number(paidAgg._sum.amountPaid || 0),
    });
  }

  res.json(data);
}
