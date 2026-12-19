const Product = require('../models/Product');
const Review = require('../models/Review');

const CREATOR_PUBLIC_FIELDS = 'name username avatar avatarColor verified plan role bio';

function formatProduct(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  if (obj.creator && typeof obj.creator === 'object') {
    obj.creator = {
      ...obj.creator,
      handle: `@${obj.creator.username}`,
    };
  }
  return obj;
}

exports.getProducts = async (req, res, next) => {
  try {
    const {
      category,
      type,
      search,
      sort = 'popular',
      featured,
      limit = 50,
      page = 1,
    } = req.query;

    const filter = { status: 'active' };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (type && ['Service', 'Course', 'Community'].includes(type)) {
      filter.type = type;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { tag: regex },
        { category: regex },
      ];
    }

    let sortObj = { salesCount: -1, rating: -1 };
    if (sort === 'rating') sortObj = { rating: -1, reviewsCount: -1 };
    if (sort === 'price-low') sortObj = { price: 1 };
    if (sort === 'price-high') sortObj = { price: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };

    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100);
    const safePage = Math.max(parseInt(page, 10) || 1, 1);

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('creator', CREATOR_PUBLIC_FIELDS)
        .sort(sortObj)
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),
      Product.countDocuments(filter),
    ]);

    res.json({
      products: items.map(formatProduct),
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyProducts = async (req, res, next) => {
  try {
    const items = await Product.find({ creator: req.user._id })
      .populate('creator', CREATOR_PUBLIC_FIELDS)
      .sort({ createdAt: -1 });
    res.json({ products: items.map(formatProduct) });
  } catch (err) {
    next(err);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('creator', CREATOR_PUBLIC_FIELDS);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const isOwnerOrAdmin =
      req.user &&
      (req.user.role === 'admin' || product.creator._id.toString() === req.user._id.toString());

    if (product.status !== 'active' && !isOwnerOrAdmin) {
      return res.status(404).json({ message: 'Product is not publicly available.' });
    }

    const reviews = await Review.find({ product: product._id })
      .populate('user', 'name username avatar avatarColor verified role')
      .sort({ createdAt: -1 });

    res.json({
      product: formatProduct(product),
      reviews,
    });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const {
      title,
      description,
      type = 'Service',
      category,
      tag,
      tagColor = 'purple',
      price,
      period = '/mo',
      deliverables = [],
      turnaround = '24–48 hours',
      status = 'active',
    } = req.body;

    // Enforce Free plan listing limit for regular users (Admins and Pro/Agency have unlimited)
    if (req.user.role !== 'admin' && req.user.plan === 'Free' && status === 'active') {
      const activeCount = await Product.countDocuments({
        creator: req.user._id,
        status: 'active',
      });
      if (activeCount >= 3) {
        return res.status(403).json({
          message: 'Free plan allows up to 3 active listings. Upgrade to Pro or save as draft.',
        });
      }
    }

    const product = await Product.create({
      title,
      description,
      creator: req.user._id,
      type,
      category,
      tag: tag || category,
      tagColor,
      price: Number(price),
      period,
      deliverables: Array.isArray(deliverables)
        ? deliverables.filter(Boolean)
        : String(deliverables || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
      turnaround,
      status: ['active', 'draft'].includes(status) ? status : 'active',
    });

    await product.populate('creator', CREATOR_PUBLIC_FIELDS);
    res.status(201).json({ product: formatProduct(product) });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const isOwner = product.creator.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You can only edit your own products.' });
    }

    const allowed = [
      'title',
      'description',
      'type',
      'category',
      'tag',
      'tagColor',
      'price',
      'period',
      'deliverables',
      'turnaround',
      'status',
    ];
    if (isAdmin) {
      allowed.push('featured');
    }

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === 'price') {
          product[key] = Number(req.body[key]);
        } else if (key === 'deliverables') {
          product[key] = Array.isArray(req.body[key])
            ? req.body[key].filter(Boolean)
            : String(req.body[key] || '')
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);
        } else {
          product[key] = req.body[key];
        }
      }
    }

    await product.save();
    await product.populate('creator', CREATOR_PUBLIC_FIELDS);

    res.json({ product: formatProduct(product) });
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

    const isOwner = product.creator.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You can only delete your own products.' });
    }

    await Review.deleteMany({ product: product._id });
    await product.deleteOne();

    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    if (product.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot review your own product.' });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const review = await Review.findOneAndUpdate(
      { product: product._id, user: req.user._id },
      { rating: numericRating, comment: String(comment || '').trim() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('user', 'name username avatar avatarColor verified role');

    const stats = await Review.aggregate([
      { $match: { product: product._id } },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      product.rating = Number(stats[0].avgRating.toFixed(1));
      product.reviewsCount = stats[0].count;
      await product.save();
    }

    res.status(201).json({
      review,
      productRating: product.rating,
      reviewsCount: product.reviewsCount,
    });
  } catch (err) {
    next(err);
  }
};
