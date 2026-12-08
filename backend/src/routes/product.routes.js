import { Router } from 'express';
import { createProduct, getMyProducts, getAllProducts, getSellerStats } from '../controllers/product.controller.js'; // <-- Added getSellerStats
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { uploadFields } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getAllProducts);

router.use(protect, restrictTo('seller', 'admin'));
router.get('/seller-stats', getSellerStats); // <-- Added this
router.post('/create', uploadFields, createProduct);
router.get('/my-products', getMyProducts);

export default router;
