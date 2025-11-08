import { Router } from 'express';
import { getInvoiceTrends } from '../controllers/stats.controller';

const router = Router();
router.get('/', getInvoiceTrends);
export default router;
