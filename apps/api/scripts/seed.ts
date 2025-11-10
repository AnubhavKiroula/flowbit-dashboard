import 'dotenv/config';
import { PrismaClient, InvoiceStatus } from '@prisma/client';
import { readFileSync, existsSync } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

function resolveDataPath() {
  const candidates = [
    // Root of repo
    path.resolve(process.cwd(), '..', '..', 'Analytics_Test_Data.json'),
    path.resolve(process.cwd(), '..', '..', 'analytics_Test_data.json'),
    // data/ directories
    path.resolve(process.cwd(), '..', 'data', 'Analytics_Test_Data.json'),
    path.resolve(process.cwd(), '..', 'data', 'analytics_Test_data.json'),
    path.resolve(process.cwd(), 'apps', 'data', 'Analytics_Test_Data.json'),
    path.resolve(process.cwd(), 'apps', 'data', 'analytics_Test_data.json'),
    path.resolve(process.cwd(), '..', '..', 'apps', 'data', 'Analytics_Test_Data.json'),
    path.resolve(process.cwd(), '..', '..', 'apps', 'data', 'analytics_Test_data.json'),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return candidates[0];
}

async function main() {
  const dataPath = resolveDataPath();
  if (!existsSync(dataPath)) {
    console.error(`Data file not found at ${dataPath}`);
    process.exit(1);
  }
  const raw = readFileSync(dataPath, 'utf-8');
  const json = JSON.parse(raw);

  // Expected shape:
  // {
  //   vendors: [{ name, category, contact_email, phone, address }],
  //   customers: [{ name, industry, email, phone }],
  //   invoices: [{ invoice_number, vendor_name, customer_name, amount, status, issue_date, due_date, category, line_items: [{ description, quantity, unit_price, total_price }], payments: [{ payment_date, payment_method, amount_paid }] }]
  // }

  // Vendors
  const vendorIdByName = new Map<string, number>();
  if (Array.isArray(json.vendors)) {
    for (const v of json.vendors) {
      const created = await prisma.vendor.upsert({
        where: { name: v.name },
        update: {
          category: v.category ?? null,
          contactEmail: v.contact_email ?? null,
          phone: v.phone ?? null,
          address: v.address ?? null,
        },
        create: {
          name: v.name,
          category: v.category ?? null,
          contactEmail: v.contact_email ?? null,
          phone: v.phone ?? null,
          address: v.address ?? null,
        },
      });
      vendorIdByName.set(created.name, created.id);
    }
  }

  // Customers
  const customerIdByName = new Map<string, number>();
  if (Array.isArray(json.customers)) {
    for (const c of json.customers) {
      const created = await prisma.customer.upsert({
        where: { name: c.name },
        update: { industry: c.industry ?? null, email: c.email ?? null, phone: c.phone ?? null },
        create: { name: c.name, industry: c.industry ?? null, email: c.email ?? null, phone: c.phone ?? null },
      });
      customerIdByName.set(created.name, created.id);
    }
  }

  // Invoices
  if (Array.isArray(json.invoices)) {
    for (const inv of json.invoices) {
      const vendorName = inv.vendor_name || inv.vendor || inv.vendorName;
      const customerName = inv.customer_name || inv.customer || inv.customerName;
      const vendorId = vendorIdByName.get(vendorName) || (await prisma.vendor.upsert({
        where: { name: vendorName },
        update: {},
        create: { name: vendorName },
      })).id;
      vendorIdByName.set(vendorName, vendorId);

      const customerId = customerIdByName.get(customerName) || (await prisma.customer.upsert({
        where: { name: customerName },
        update: {},
        create: { name: customerName },
      })).id;
      customerIdByName.set(customerName, customerId);

      const invNumber = String(inv.invoice_number || inv.invoiceNumber || inv.number);
      const updated = await prisma.invoice.upsert({
        where: { invoiceNumber: invNumber },
        update: {
          vendorId,
          customerId,
          amount: inv.amount ? String(inv.amount) : '0',
          status: (inv.status || 'PENDING') as InvoiceStatus,
          issueDate: new Date(inv.issue_date || inv.issueDate || Date.now()),
          dueDate: new Date(inv.due_date || inv.dueDate || Date.now()),
          category: inv.category ?? null,
          lineItems: inv.line_items && Array.isArray(inv.line_items) ? {
            deleteMany: {},
            create: inv.line_items.map((li: any) => ({
              description: li.description || '',
              quantity: Number(li.quantity || 1),
              unitPrice: li.unit_price ? String(li.unit_price) : '0',
              totalPrice: li.total_price ? String(li.total_price) : '0',
            })),
          } : undefined,
          payments: inv.payments && Array.isArray(inv.payments) ? {
            deleteMany: {},
            create: inv.payments.map((p: any) => ({
              paymentDate: new Date(p.payment_date || p.date || Date.now()),
              paymentMethod: p.payment_method || p.method || 'unknown',
              amountPaid: p.amount_paid ? String(p.amount_paid) : '0',
            })),
          } : undefined,
        },
        create: {
          invoiceNumber: invNumber,
          vendorId,
          customerId,
          amount: inv.amount ? String(inv.amount) : '0',
          status: (inv.status || 'PENDING') as InvoiceStatus,
          issueDate: new Date(inv.issue_date || inv.issueDate || Date.now()),
          dueDate: new Date(inv.due_date || inv.dueDate || Date.now()),
          category: inv.category ?? null,
          lineItems: inv.line_items && Array.isArray(inv.line_items) ? {
            create: inv.line_items.map((li: any) => ({
              description: li.description || '',
              quantity: Number(li.quantity || 1),
              unitPrice: li.unit_price ? String(li.unit_price) : '0',
              totalPrice: li.total_price ? String(li.total_price) : '0',
            })),
          } : undefined,
          payments: inv.payments && Array.isArray(inv.payments) ? {
            create: inv.payments.map((p: any) => ({
              paymentDate: new Date(p.payment_date || p.date || Date.now()),
              paymentMethod: p.payment_method || p.method || 'unknown',
              amountPaid: p.amount_paid ? String(p.amount_paid) : '0',
            })),
          } : undefined,
        },
      });

      console.log(`Seeded/updated invoice ${updated.invoiceNumber}`);
    }
  }

  console.log('Seeding complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });