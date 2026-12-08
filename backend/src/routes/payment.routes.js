import { Router } from 'express';
import { initializePayment, handleWebhook, getMyOrders, downloadFile, verifyPayment } from '../controllers/payment.controller.js'; // <-- Added verifyPayment
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/webhook', handleWebhook);
router.post('/initialize', protect, initializePayment);
router.get('/my-orders', protect, getMyOrders);
router.get('/download/:orderId', protect, downloadFile);
router.get('/verify/:reference', protect, verifyPayment); // <-- Added this

export default router;
