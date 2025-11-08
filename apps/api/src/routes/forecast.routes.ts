import { Router } from 'express';
import { getCashOutflow } from '../controllers/stats.controller';

const router = Router();

router.get('/', getCashOutflow);

export default router;