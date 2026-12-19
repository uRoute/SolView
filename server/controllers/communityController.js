const CommunityPost = require('../models/CommunityPost');

exports.getPosts = async (req, res, next) => {
  try {
    const posts = await CommunityPost.find()
      .populate('author', 'name username avatar avatarColor role verified plan')
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50);

    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

exports.createPost = async (req, res, next) => {
  try {
    const { title, content, category = 'Discussion' } = req.body;
    const post = await CommunityPost.create({
      author: req.user._id,
      title,
      content,
      category,
      pinned: req.user.role === 'admin' && Boolean(req.body.pinned),
    });

    await post.populate('author', 'name username avatar avatarColor role verified plan');
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
};

exports.toggleLike = async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const userId = req.user._id.toString();
    const index = post.likes.findIndex((id) => id.toString() === userId);
    if (index >= 0) {
      post.likes.splice(index, 1);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    await post.populate('author', 'name username avatar avatarColor role verified plan');
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

exports.togglePin = async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.pinned = !post.pinned;
    await post.save();
    await post.populate('author', 'name username avatar avatarColor role verified plan');
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await post.deleteOne();
    res.json({ message: 'Post removed.' });
  } catch (err) {
    next(err);
  }
};
