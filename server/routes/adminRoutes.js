import express from 'express';
import protect from '../middleware/authMiddleware.js';
import admin from '../middleware/adminMiddleware.js';

import {
  getAdminDashboard,
  getAdminUsers,
  getAdminOrders,
  getAdminProducts,
  adminUpdateOrderStatus,
  adminUpdateUser,
} from '../controllers/adminController.js';

const router = express.Router();

router.get('/dashboard', protect, admin, getAdminDashboard);
router.get('/users', protect, admin, getAdminUsers);
router.get('/orders', protect, admin, getAdminOrders);
router.get('/products', protect, admin, getAdminProducts);

router.put('/orders/:id', protect, admin, adminUpdateOrderStatus);
router.put('/users/:id', protect, admin, adminUpdateUser);

// Products delete (explicit route as required)
router.delete('/products/:id', protect, admin, adminUpdateUser.deleteProduct);

export default router;

