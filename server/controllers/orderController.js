const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

function getFeeRateForPlan(plan) {
  if (plan === 'Agency') return 0.01;
  if (plan === 'Pro') return 0.03;
  return 0.1;
}

exports.createOrder = async (req, res, next) => {
  try {
    const { productId, notes = '' } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'productId is required.' });
    }

    const product = await Product.findById(productId).populate('creator', 'plan name username');
    if (!product || product.status !== 'active') {
      return res.status(404).json({ message: 'This product is not available for purchase.' });
    }

    if (product.creator._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot purchase your own listing.' });
    }

    const feeRate = getFeeRateForPlan(product.creator.plan);
    const amount = Number(product.price);
    const platformFee = Number((amount * feeRate).toFixed(2));
    const netAmount = Number((amount - platformFee).toFixed(2));

    const order = await Order.create({
      buyer: req.user._id,
      seller: product.creator._id,
      product: product._id,
      productTitleSnapshot: product.title,
      amount,
      platformFeeRate: feeRate,
      platformFee,
      netAmount,
      status: 'completed',
      notes: String(notes || '').trim(),
    });

    product.salesCount += 1;
    await product.save();

    await order.populate([
      { path: 'buyer', select: 'name username email avatar avatarColor' },
      { path: 'seller', select: 'name username email avatar avatarColor' },
      { path: 'product', select: 'title type category price period' },
    ]);

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

exports.getMyPurchases = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('seller', 'name username avatar avatarColor verified')
      .populate('product', 'title type category price period')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getMySales = async (req, res, next) => {
  try {
    const orders = await Order.find({ seller: req.user._id })
      .populate('buyer', 'name username email avatar avatarColor')
      .populate('product', 'title type category price period')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const sellerId = req.user._id;

    const [sales, purchasesCount, products] = await Promise.all([
      Order.find({ seller: sellerId, status: { $ne: 'refunded' } })
        .populate('buyer', 'name username avatar avatarColor')
        .populate('product', 'title type')
        .sort({ createdAt: -1 }),
      Order.countDocuments({ buyer: req.user._id, status: { $ne: 'refunded' } }),
      Product.find({ creator: sellerId }),
    ]);

    const totalEarnings = Number(sales.reduce((sum, s) => sum + (s.netAmount || s.amount), 0).toFixed(2));
    const grossSales = Number(sales.reduce((sum, s) => sum + s.amount, 0).toFixed(2));
    const totalFees = Number(sales.reduce((sum, s) => sum + (s.platformFee || 0), 0).toFixed(2));
    const uniqueCustomers = new Set(sales.map((s) => s.buyer?._id?.toString()).filter(Boolean)).size;

    const ratedProducts = products.filter((p) => p.rating > 0);
    const avgRating =
      ratedProducts.length > 0
        ? Number((ratedProducts.reduce((sum, p) => sum + p.rating, 0) / ratedProducts.length).toFixed(1))
        : 0;

    // Build last 6 months chart
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const earningsByMonth = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const value = sales
        .filter((s) => {
          const sd = new Date(s.createdAt);
          return sd.getFullYear() === y && sd.getMonth() === m;
        })
        .reduce((sum, s) => sum + (s.netAmount || s.amount), 0);

      earningsByMonth.push({
        month: monthNames[m],
        value: Math.round(value),
      });
    }

    const recentSales = sales.slice(0, 6).map((s) => ({
      _id: s._id,
      buyer: s.buyer ? s.buyer.name : 'Customer',
      avatar: s.buyer ? s.buyer.avatar : 'C',
      color: s.buyer ? s.buyer.avatarColor : '#7C3AED',
      product: s.product ? s.product.title : s.productTitleSnapshot,
      amount: s.amount,
      netAmount: s.netAmount,
      createdAt: s.createdAt,
    }));

    const communityProducts = products.filter((p) => p.type === 'Community');
    const communityMembers = communityProducts.reduce((sum, p) => sum + (p.salesCount || 0), 0);
    const communityMRR = communityProducts.reduce((sum, p) => sum + (p.salesCount || 0) * p.price, 0);

    res.json({
      stats: {
        totalEarnings,
        grossSales,
        totalFees,
        activeCustomers: uniqueCustomers,
        totalOrdersSold: sales.length,
        totalPurchases: purchasesCount,
        productsListed: products.length,
        activeProducts: products.filter((p) => p.status === 'active').length,
        avgRating,
        communityMembers,
        communityMRR,
      },
      earningsByMonth,
      recentSales,
    });
  } catch (err) {
    next(err);
  }
};
