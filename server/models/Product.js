const mongoose = require('mongoose');

const CATEGORIES = [
  'Gaming Clips',
  'IRL',
  'Sports',
  'Podcasts',
  'Courses',
  'Communities',
  'Highlights',
];

const TAG_COLORS = ['purple', 'cyan', 'green', 'orange', 'red', 'teal', 'pink'];

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['Service', 'Course', 'Community'],
      default: 'Service',
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    tag: {
      type: String,
      trim: true,
      default: function () {
        return this.category;
      },
    },
    tagColor: {
      type: String,
      enum: TAG_COLORS,
      default: 'purple',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least $1'],
      max: [10000, 'Price cannot exceed $10,000'],
    },
    period: {
      type: String,
      enum: ['/mo', '/clip', '/once'],
      default: '/mo',
    },
    deliverables: {
      type: [String],
      default: [],
    },
    turnaround: {
      type: String,
      default: '24–48 hours',
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'active',
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    salesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ title: 'text', description: 'text', tag: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.TAG_COLORS = TAG_COLORS;
