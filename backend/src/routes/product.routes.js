import { Router } from 'express';
import { createProduct, getMyProducts, getAllProducts } from '../controllers/product.controller.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { uploadFields } from '../middleware/upload.middleware.js';

const router = Router();

// 1. PUBLIC ROUTE: Anyone can view the marketplace
router.get('/', getAllProducts);

// 2. PROTECTED ROUTES: Require login and Seller/Admin role
router.use(protect, restrictTo('seller', 'admin'));

router.post('/create', uploadFields, createProduct);
router.get('/my-products', getMyProducts);

export default router;
