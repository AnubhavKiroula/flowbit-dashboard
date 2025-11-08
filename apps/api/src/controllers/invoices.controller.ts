import { prisma } from '../prisma/client';
import { Request, Response } from 'express';
import { getPagination } from '../utils/helpers';

export async function listInvoices(req: Request, res: Response) {
  const { page, perPage, skip } = getPagination(req.query);
  const search = (req.query.search as string) || '';
  const status = (req.query.status as string) || undefined;
  const category = (req.query.category as string) || undefined;

  const where: any = {};
  if (status) where.status = status as any;
  if (category) where.category = category;

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search, mode: 'insensitive' } },
      { vendor: { name: { contains: search, mode: 'insensitive' } } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: { issueDate: 'desc' },
      include: { vendor: true, customer: true, _count: { select: { lineItems: true, payments: true } } },
      skip,
      take: perPage,
    }),
    prisma.invoice.count({ where }),
  ]);

  res.json({
    page,
    perPage,
    total,
    items: items.map((i) => ({
      id: i.id,
      invoice_number: i.invoiceNumber,
      vendor: i.vendor?.name,
      customer: i.customer?.name,
      amount: Number(i.amount),
      status: i.status,
      issue_date: i.issueDate,
      due_date: i.dueDate,
      category: i.category,
      line_item_count: i._count.lineItems,
      payment_count: i._count.payments,
    })),
  });
}