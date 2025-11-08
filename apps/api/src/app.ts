import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import statsRouter from './routes/stats.routes';
import invoicesRouter from './routes/invoices.routes';
import vendorsRouter from './routes/vendors.routes';
import forecastRouter from './routes/forecast.routes';
import chatRouter from './routes/chat.routes';
import invoiceTrendsRouter from './routes/invoice_trends.routes';
import categorySpendRouter from './routes/category_spend.routes';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health
app.get('/health', (_req, res) => res.json({ ok: true }));

// API routes
app.use('/stats', statsRouter);
app.use('/invoice-trends', invoiceTrendsRouter);
app.use('/category-spend', categorySpendRouter);
app.use('/invoices', invoicesRouter);
app.use('/vendors', vendorsRouter);
app.use('/cash-outflow', forecastRouter);
app.use('/chat-with-data', chatRouter);

export default app;