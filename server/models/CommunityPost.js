const mongoose = require('mongoose');

const communityPostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      minlength: 3,
      maxlength: 140,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
      minlength: 5,
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: ['Announcement', 'Tip', 'Showcase', 'Discussion'],
      default: 'Discussion',
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CommunityPost', communityPostSchema);
