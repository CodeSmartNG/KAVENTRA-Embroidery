import { Router } from 'express';
import { requestWithdrawal } from '../controllers/seller.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect, restrictTo('seller', 'admin'));
router.post('/request-withdrawal', requestWithdrawal);

export default router;
