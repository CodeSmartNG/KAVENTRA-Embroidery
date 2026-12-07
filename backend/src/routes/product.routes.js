import { Router } from 'express';
import { createProduct, getMyProducts } from '../controllers/product.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { uploadFields } from '../middleware/upload.middleware.js';

const router = Router();

// Only approved sellers (or admins) can upload
// For testing, we allow 'pending' sellers for now, but ideally you check sellerStatus === 'approved'
router.use(protect, restrictTo('seller', 'admin'));

router.post('/create', uploadFields, createProduct);
router.get('/my-products', getMyProducts);

export default router;
