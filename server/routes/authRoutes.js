const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const WeddingPlanner = require('../models/WeddingPlanner');
const { protect, signToken } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, role = 'customer', city, state, businessName, vendorCategory } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    // Public registration allows customer, vendor, or planner (admin must be provisioned server-side)
    const allowedRole = ['customer', 'vendor', 'planner'].includes(role) ? role : 'customer';

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone,
      role: allowedRole,
      city,
      state,
    });

    if (allowedRole === 'planner') {
      await WeddingPlanner.create({
        user: user._id,
        fullName: name,
        phone,
        citiesCovered: city ? [city] : [],
        isVerified: false,
      });
    }

    req.user = user;
    await logAudit(req, 'USER_REGISTER', 'User', user._id, { role: allowedRole }, 201);

    const token = signToken(user);
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city,
        state: user.state,
        weddingProfile: user.weddingProfile,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    req.user = user;
    await logAudit(req, 'USER_LOGIN', 'User', user._id, { role: user.role });

    const token = signToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city,
        state: user.state,
        weddingProfile: user.weddingProfile,
        isDemoAccount: user.isDemoAccount,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      phone: req.user.phone,
      city: req.user.city,
      state: req.user.state,
      weddingProfile: req.user.weddingProfile,
      isDemoAccount: req.user.isDemoAccount,
    },
  });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, phone, city, state, weddingProfile } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name ? { name } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(city !== undefined ? { city } : {}),
        ...(state !== undefined ? { state } : {}),
        ...(weddingProfile ? { weddingProfile } : {}),
      },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user: updated });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/demo-accounts (Transparently displays demo test credentials)
router.get('/demo-accounts', (req, res) => {
  res.json({
    success: true,
    note: 'Demo test accounts for evaluating Customer, Admin, Vendor, and Planner portals.',
    accounts: [
      { role: 'customer', label: 'Customer (Couple)', email: 'customer@vivaahvista.in', password: 'Password123!' },
      { role: 'admin', label: 'Admin Business Control', email: 'admin@vivaahvista.in', password: 'Password123!' },
      { role: 'vendor', label: 'Vendor Partner', email: 'vendor@vivaahvista.in', password: 'Password123!' },
      { role: 'planner', label: 'Lead Wedding Planner', email: 'planner@vivaahvista.in', password: 'Password123!' },
    ],
  });
});

module.exports = router;
