import express from 'express';
import {
  getStripeConfig,
  createCheckoutSession,
  confirmOrderPayment,
} from '../controllers/paymentController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/config', getStripeConfig);
router.post('/create-session', protect, createCheckoutSession);
router.post('/confirm', protect, confirmOrderPayment);

export default router;
