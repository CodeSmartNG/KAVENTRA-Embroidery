import { Router } from 'express';
import { getUsers, updateSellerStatus, getAdminStats, paySeller } from '../controllers/admin.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';

const router = Router();

// Require login AND admin role for all routes below
router.use(protect, restrictTo('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/status', updateSellerStatus);
router.post('/users/:id/pay', paySeller); // <-- Added this

export default router;
