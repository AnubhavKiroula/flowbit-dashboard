import { Router } from 'express';
import { getCategorySpend } from '../controllers/stats.controller';

const router = Router();
router.get('/', getCategorySpend);
export default router;
