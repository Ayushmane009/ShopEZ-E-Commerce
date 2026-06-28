import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Place a new order
// @route   POST /api/orders/place
// @access  Private
export const placeOrder = async (req, res) => {
  try {
    const { name, email, mobile, address, pincode, paymentMethod } = req.body;

    // Validate shipping info
    if (!name || !email || !mobile || !address || !pincode) {
      return res.status(400).json({ message: 'Please provide all shipping details' });
    }

    // Get user's cart
    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    // Build order products and calculate total
    let totalAmount = 0;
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

      totalAmount += discountedPrice * item.quantity;

      // Reduce stock
      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Create order
    const order = await Order.create({
      userId: req.user._id,
      name,
      email,
      mobile,
      address,
      pincode,
      products: orderProducts,
      totalAmount,
      paymentMethod: paymentMethod || 'COD',
      orderStatus: 'Order Placed',
    });

    // Clear cart after order
    cart.items = [];
    await cart.save();

    res.status(201).json({ order, message: 'Order placed successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Admin
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('userId', 'username email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/status/:id
// @access  Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const validStatuses = ['Order Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // If cancelling, restore stock
    if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.products) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.json({ order, message: 'Order status updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order stats (Admin)
// @route   GET /api/orders/stats
// @access  Admin
export const getOrderStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.json({
      totalOrders,
      totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
