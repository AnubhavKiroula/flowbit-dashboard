import { Router } from 'express';
import { getTopVendors } from '../controllers/stats.controller';

const router = Router();

router.get('/top10', getTopVendors);

export default router;