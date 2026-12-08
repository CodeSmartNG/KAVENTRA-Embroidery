import { Router } from 'express';
import { initializePayment, handleWebhook, getMyOrders } from '../controllers/payment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

// Webhook must be public (Paystack doesn't send a JWT token)
// Important: It needs to be defined BEFORE express.json() in server.js or use a raw body parser
router.post('/webhook', handleWebhook);

// Protected routes
router.post('/initialize', protect, initializePayment);
router.get('/my-orders', protect, getMyOrders);

export default router;
