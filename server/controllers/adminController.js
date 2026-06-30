import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

// @desc    Get admin dashboard analytics summary
// @route   GET /api/admin/dashboard
// @access  Admin
export const getAdminDashboard = async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, pendingOrders, deliveredOrders, lowStockProducts] =
      await Promise.all([
        User.countDocuments({}),
        Product.countDocuments({}),
        Order.countDocuments({}),
        Order.countDocuments({ orderStatus: { $ne: 'Delivered', $ne: 'Cancelled' } }),
        Order.countDocuments({ orderStatus: 'Delivered' }),
        Product.countDocuments({ stock: { $gt: 0, $lt: 10 } }),
      ]);

    const revenueAgg = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' }, paymentStatus: { $in: ['Paid'] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const totalRevenue = revenueAgg?.[0]?.total || 0;

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      lowStockProducts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get users list (Admin)
// @route   GET /api/admin/users
// @access  Admin
export const getAdminUsers = async (req, res) => {
  try {
    const { search = '', page = '1', limit = '10', isActive } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;

    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Enrich with orders/spending cheaply using aggregation per page
    const userIds = users.map((u) => u._id);
    const ordersAgg = await Order.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: '$userId', ordersCount: { $sum: 1 }, spending: { $sum: '$totalAmount' } } },
    ]);
    const aggMap = new Map(ordersAgg.map((a) => [String(a._id), a]));

    const enriched = users.map((u) => {
      const m = aggMap.get(String(u._id));
      return {
        ...u.toObject(),
        totalOrders: m?.ordersCount || 0,
        totalSpending: m?.spending || 0,
      };
    });

    res.json({ users: enriched, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders list (Admin)
// @route   GET /api/admin/orders
// @access  Admin
export const getAdminOrders = async (req, res) => {
  try {
    const { search = '', page = '1', limit = '10', paymentStatus } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (paymentStatus && paymentStatus !== 'all') {
      filter.paymentStatus = paymentStatus;
    }

    if (search) {
      // best-effort match against name/email
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({ orders, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get products list (Admin)
// @route   GET /api/admin/products
// @access  Admin
export const getAdminProducts = async (req, res) => {
  try {
    const { search = '', category = '', stockStatus = 'all', page = '1', limit = '10' } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }
    if (category) {
      filter.category = { $regex: category, $options: 'i' };
    }

    if (stockStatus && stockStatus !== 'all') {
      if (stockStatus === 'In Stock') filter.stock = { $gte: 10 };
      if (stockStatus === 'Low Stock') filter.stock = { $gt: 0, $lt: 10 };
      if (stockStatus === 'Out of Stock') filter.stock = { $eq: 0 };
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({ products, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin update order status
// @route   PUT /api/admin/orders/:id
// @access  Admin
export const adminUpdateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // restore stock on cancel
    if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.products) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
      }
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.json({ order, message: 'Order status updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin update user role / disable account
// @route   PUT /api/admin/users/:id
// @access  Admin
export const adminUpdateUser = async (req, res) => {
  try {
    const { usertype, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (usertype) user.usertype = usertype;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.json({ user: { ...user.toObject(), password: undefined }, message: 'User updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin delete product (kept for explicit route usage)
// @route   DELETE /api/admin/products/:id
// @access  Admin
adminUpdateUser.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

