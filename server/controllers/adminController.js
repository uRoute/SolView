const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const CommunityPost = require('../models/CommunityPost');

exports.getOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      adminCount,
      totalProducts,
      activeProducts,
      orders,
      postsCount,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'suspended' }),
      User.countDocuments({ role: 'admin' }),
      Product.countDocuments(),
      Product.countDocuments({ status: 'active' }),
      Order.find()
        .populate('buyer', 'name username email avatar avatarColor')
        .populate('seller', 'name username email avatar avatarColor')
        .populate('product', 'title type')
        .sort({ createdAt: -1 }),
      CommunityPost.countDocuments(),
    ]);

    const completedOrders = orders.filter((o) => o.status !== 'refunded');
    const totalGMV = Number(completedOrders.reduce((s, o) => s + o.amount, 0).toFixed(2));
    const platformRevenue = Number(completedOrders.reduce((s, o) => s + o.platformFee, 0).toFixed(2));

    // 6-month platform GMV chart
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyVolume = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const monthOrders = completedOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od.getFullYear() === y && od.getMonth() === m;
      });
      monthlyVolume.push({
        month: monthNames[m],
        gmv: Math.round(monthOrders.reduce((s, o) => s + o.amount, 0)),
        fees: Number(monthOrders.reduce((s, o) => s + o.platformFee, 0).toFixed(2)),
        orders: monthOrders.length,
      });
    }

    res.json({
      metrics: {
        totalUsers,
        activeUsers,
        suspendedUsers,
        adminCount,
        regularUserCount: totalUsers - adminCount,
        totalProducts,
        activeProducts,
        totalOrders: orders.length,
        completedOrders: completedOrders.length,
        refundedOrders: orders.length - completedOrders.length,
        totalGMV,
        platformRevenue,
        postsCount,
      },
      monthlyVolume,
      recentOrders: orders.slice(0, 8),
    });
  } catch (err) {
    next(err);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const filter = {};
    if (role && ['user', 'admin'].includes(role)) filter.role = role;
    if (status && ['active', 'suspended'].includes(status)) filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { username: regex }, { email: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ users: users.map((u) => u.toPublicJSON()) });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isSelf = target._id.toString() === req.user._id.toString();

    if (req.body.role !== undefined) {
      if (!['user', 'admin'].includes(req.body.role)) {
        return res.status(400).json({ message: 'Role must be user or admin.' });
      }
      if (isSelf && req.body.role !== 'admin') {
        return res.status(400).json({ message: 'You cannot demote your own admin account.' });
      }
      target.role = req.body.role;
    }

    if (req.body.status !== undefined) {
      if (!['active', 'suspended'].includes(req.body.status)) {
        return res.status(400).json({ message: 'Status must be active or suspended.' });
      }
      if (isSelf && req.body.status === 'suspended') {
        return res.status(400).json({ message: 'You cannot suspend your own account.' });
      }
      target.status = req.body.status;
    }

    if (req.body.verified !== undefined) {
      target.verified = Boolean(req.body.verified);
    }

    if (req.body.plan !== undefined) {
      if (!['Free', 'Pro', 'Agency'].includes(req.body.plan)) {
        return res.status(400).json({ message: 'Invalid plan.' });
      }
      target.plan = req.body.plan;
    }

    await target.save();
    res.json({ user: target.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await Product.updateMany({ creator: user._id }, { status: 'archived' });
    await Review.deleteMany({ user: user._id });
    await CommunityPost.deleteMany({ author: user._id });
    await user.deleteOne();

    res.json({ message: `User ${user.name} deleted and their listings archived.` });
  } catch (err) {
    next(err);
  }
};

exports.getAllProducts = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && ['active', 'draft', 'archived'].includes(status)) filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { category: regex }, { tag: regex }];
    }

    const products = await Product.find(filter)
      .populate('creator', 'name username email avatar avatarColor verified role')
      .sort({ createdAt: -1 });

    res.json({ products });
  } catch (err) {
    next(err);
  }
};

exports.moderateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (req.body.status !== undefined) {
      if (!['active', 'draft', 'archived'].includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid status.' });
      }
      product.status = req.body.status;
    }

    if (req.body.featured !== undefined) {
      product.featured = Boolean(req.body.featured);
    }

    await product.save();
    await product.populate('creator', 'name username email avatar avatarColor verified role');
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await Review.deleteMany({ product: product._id });
    await product.deleteOne();
    res.json({ message: 'Product removed by admin.' });
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['completed', 'pending', 'refunded'].includes(status)) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('buyer', 'name username email avatar avatarColor')
      .populate('seller', 'name username email avatar avatarColor')
      .populate('product', 'title type category')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.refundOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.status === 'refunded') {
      return res.status(400).json({ message: 'Order is already refunded.' });
    }

    order.status = 'refunded';
    await order.save();

    await Product.findByIdAndUpdate(order.product, { $inc: { salesCount: -1 } });
    await order.populate([
      { path: 'buyer', select: 'name username email avatar avatarColor' },
      { path: 'seller', select: 'name username email avatar avatarColor' },
      { path: 'product', select: 'title type category' },
    ]);

    res.json({ order });
  } catch (err) {
    next(err);
  }
};
