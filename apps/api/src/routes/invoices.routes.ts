import { Router } from 'express';
import { listInvoices } from '../controllers/invoices.controller';

const router = Router();

router.get('/', listInvoices);

export default router;