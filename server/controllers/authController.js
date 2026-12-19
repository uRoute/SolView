const User = require('../models/User');
const { signToken } = require('../middleware/auth');

const AVATAR_COLORS = ['#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#14B8A6'];

exports.register = async (req, res, next) => {
  try {
    const { name, username, email, password, plan } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const derivedUsername = (
      username ||
      name.toLowerCase().replace(/[^a-z0-9]/g, '') + Math.floor(100 + Math.random() * 900)
    )
      .trim()
      .toLowerCase()
      .replace(/^@/, '');

    const existing = await User.findOne({
      $or: [{ email: cleanEmail }, { username: derivedUsername }],
    });

    if (existing) {
      const conflictField = existing.email === cleanEmail ? 'email' : 'username';
      return res.status(409).json({ message: `That ${conflictField} is already registered.` });
    }

    const validPlan = ['Free', 'Pro', 'Agency'].includes(plan) ? plan : 'Free';
    const randomColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    // Public registration always creates a regular 'user' role to prevent privilege escalation
    const user = await User.create({
      name: name.trim(),
      username: derivedUsername,
      email: cleanEmail,
      password,
      role: 'user',
      plan: validPlan,
      avatar: name.trim().charAt(0).toUpperCase(),
      avatarColor: randomColor,
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        message: 'This account is suspended. Please contact a SolView administrator.',
      });
    }

    const token = signToken(user);
    res.json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
};

exports.updateMe = async (req, res, next) => {
  try {
    const allowed = ['name', 'username', 'bio', 'avatarColor', 'plan'];
    const updates = {};

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
      }
    }

    if (updates.username) {
      updates.username = updates.username.toLowerCase().replace(/^@/, '');
    }

    if (updates.name) {
      updates.avatar = updates.name.charAt(0).toUpperCase();
    }

    if (updates.plan && !['Free', 'Pro', 'Agency'].includes(updates.plan)) {
      return res.status(400).json({ message: 'Invalid plan selected.' });
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ user: updated.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};
