import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import createStripeInstance from '../config/stripe.js';

const getStripe = () => createStripeInstance();

// @desc    Get Stripe publishable key configuration
// @route   GET /api/payment/config
// @access  Public
export const getStripeConfig = async (req, res) => {
  res.json({
    publishableKey: process.env.VITE_STRIPE_PUBLISHABLE_KEY || '',
  });
};

// @desc    Create Stripe Checkout Session and create pending order
// @route   POST /api/payment/create-session
// @access  Private
export const createCheckoutSession = async (req, res) => {
  try {
    const { name, email, mobile, address, pincode } = req.body;

    const requestedPaymentMethod = req.body?.paymentMethod;
    if (requestedPaymentMethod && requestedPaymentMethod !== 'STRIPE') {
      return res.status(400).json({ message: 'Invalid payment method' });
    }

    // Validate shipping info
    if (!name || !email || !mobile || !address || !pincode) {
      return res.status(400).json({ message: 'Please provide all shipping details' });
    }

    // Get user's cart
    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const stripeInstance = getStripe();

    // Build order products and calculate total
    let cartTotal = 0;
    const orderProducts = [];

    for (const item of cart.items) {
      const product = item.productId;
      if (!product) continue;

      const discountedPrice = Math.round(
        product.price - (product.price * product.discount) / 100
      );

      orderProducts.push({
        productId: product._id,
        title: product.title,
        size: item.size,
        quantity: item.quantity,
        price: discountedPrice,
      });

      cartTotal += discountedPrice * item.quantity;
    }

    // Determine shipping and grand total
    const shippingCost = cartTotal > 999 ? 0 : 99;
    const grandTotal = cartTotal + shippingCost;

    // Create a pending order in the database first
    const order = await Order.create({
      userId: req.user._id,
      name,
      email,
      mobile,
      address,
      pincode,
      products: orderProducts,
      totalAmount: grandTotal,
      paymentMethod: 'STRIPE',
      paymentStatus: 'Pending',
      orderStatus: 'Pending Payment',
    });

    // Reduce stock for products in order
    for (const item of orderProducts) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // Build Stripe Line Items
    const lineItems = orderProducts.map((item) => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: `${item.title} (Size: ${item.size})`,
        },
        unit_amount: item.price * 100, // Stripe expects amount in paise
      },
      quantity: item.quantity,
    }));

    // Add shipping cost to Stripe Line Items if applicable
    if (shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency: 'inr',
          product_data: {
            name: 'Shipping Charges',
          },
          unit_amount: shippingCost * 100,
        },
        quantity: 1,
      });
    }

    // Create Stripe Checkout Session
    const session = await stripeInstance.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `http://localhost:5173/payment/success?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/payment/cancelled?payment=cancelled`,
      customer_email: email,
      metadata: {
        orderId: order._id.toString(),
      },
    });

    // Save Stripe session ID and (if available) PaymentIntent id to order
    order.stripeSessionId = session.id;
    if (session.payment_intent) {
      order.stripePaymentIntentId = session.payment_intent;
    }
    await order.save();

    res.status(201).json({
      url: session.url,
      sessionId: session.id,
      orderId: order._id,
      stripePaymentIntentId: session.payment_intent || null,
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Confirm Stripe checkout session and finalize order
// @route   POST /api/payment/confirm
// @access  Private
export const confirmOrderPayment = async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: 'Session ID is required' });
    }

    // Find the order by Stripe session ID
    const order = await Order.findOne({ stripeSessionId: sessionId });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if order is already processed
    if (order.paymentStatus === 'Paid') {
      return res.json({ order, message: 'Order already paid and processed' });
    }

    const stripeInstance = getStripe();

    // Retrieve session from Stripe to verify status
    const session = await stripeInstance.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      // Update order status
      order.paymentStatus = 'Paid';
      order.orderStatus = 'Order Placed';

      if (session.payment_intent) {
        order.stripePaymentIntentId = session.payment_intent;
      }

      await order.save();

      // Clear the user's cart
      const cart = await Cart.findOne({ userId: order.userId });
      if (cart) {
        cart.items = [];
        await cart.save();
      }

      res.json({ order, message: 'Payment successful, order completed!' });
    } else {
      // Payment failed or incomplete
      order.paymentStatus = 'Failed';
      await order.save();

      // Restore stock
      for (const item of order.products) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }

      res.status(400).json({ message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({ message: error.message });
  }
};
