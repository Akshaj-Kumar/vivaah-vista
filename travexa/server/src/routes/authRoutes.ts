import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { User, Traveller, Notification, Role } from '../models';
import {
  AuthRequest,
  protect,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../middleware/auth';
import { logAudit } from '../middleware/security';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(7).max(20).optional(),
  password: z.string().min(6),
});

const serializeUser = (u: InstanceType<typeof User>) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  avatarUrl: u.avatarUrl,
  isVerified: u.isVerified,
  isEmailVerified: u.isEmailVerified,
  isPhoneVerified: u.isPhoneVerified,
  savedAddresses: u.savedAddresses,
  travelPreferences: u.travelPreferences,
  isDemoAccount: u.isDemoAccount,
  createdAt: (u as unknown as { createdAt: Date }).createdAt,
});

router.post('/register', async (req, res: Response): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid registration details', errors: parsed.error.flatten() });
      return;
    }

    const { name, email, phone, password } = parsed.data;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const roleDoc = await Role.findOne({ name: 'customer' });

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      role: 'customer',
      roleRef: roleDoc?._id,
      otpCode,
      otpExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      isVerified: true,
      isEmailVerified: true,
    });

    const accessToken = signAccessToken(String(user._id), user.role);
    const refreshToken = signRefreshToken(String(user._id), user.role);
    user.refreshTokens.push(refreshToken);
    await user.save();

    await Notification.create({
      userId: user._id,
      title: 'Welcome to TRAVEXA!',
      message: 'Your TRAVEXA travel account is ready. Use code TRAVEXA10 on your first booking.',
      category: 'promo',
      link: '/packages',
    });

    res.cookie('travexa_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully. OTP generated for verification.',
      data: {
        user: serializeUser(user),
        accessToken,
        refreshToken,
        devOtpPreview: process.env.NODE_ENV !== 'production' ? otpCode : undefined,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/verify-otp', async (req, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body as { email?: string; otp?: string };
    if (!email || !otp) {
      res.status(400).json({ success: false, message: 'Email and OTP code are required.' });
      return;
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.otpCode || user.otpCode !== otp || (user.otpExpiresAt && user.otpExpiresAt < new Date())) {
      res.status(400).json({ success: false, message: 'Invalid or expired OTP code.' });
      return;
    }
    user.isVerified = true;
    user.isEmailVerified = true;
    user.isPhoneVerified = Boolean(user.phone);
    user.otpCode = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.json({ success: true, message: 'Account verified successfully.', data: { user: serializeUser(user) } });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/login', async (req, res: Response): Promise<void> => {
  try {
    const { identifier, email, password } = req.body as { identifier?: string; email?: string; password?: string };
    const loginKey = (identifier || email || '').trim();
    if (!loginKey || !password) {
      res.status(400).json({ success: false, message: 'Email/phone and password are required.' });
      return;
    }

    const query = loginKey.includes('@') ? { email: loginKey.toLowerCase() } : { phone: loginKey };
    const user = await User.findOne(query);
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials.' });
      return;
    }
    if (user.status === 'suspended') {
      res.status(403).json({ success: false, message: 'Account is suspended. Contact TRAVEXA Support.' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, message: 'Invalid credentials.' });
      return;
    }

    const accessToken = signAccessToken(String(user._id), user.role);
    const refreshToken = signRefreshToken(String(user._id), user.role);
    user.refreshTokens = [...user.refreshTokens.slice(-4), refreshToken];
    user.lastLoginAt = new Date();
    await user.save();

    res.cookie('travexa_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    const authReq = req as AuthRequest;
    authReq.user = user;
    await logAudit(authReq, 'USER_LOGIN', 'User', String(user._id));

    res.json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: serializeUser(user),
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/google', async (req, res: Response): Promise<void> => {
  try {
    const { email, name, googleId } = req.body as { email?: string; name?: string; googleId?: string };
    if (!email) {
      res.status(400).json({ success: false, message: 'Google profile email is required.' });
      return;
    }
    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const randomPass = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      user = await User.create({
        name: name || email.split('@')[0],
        email: email.toLowerCase(),
        passwordHash: randomPass,
        googleId: googleId || `google_${Date.now()}`,
        isVerified: true,
        isEmailVerified: true,
        role: 'customer',
      });
    }

    const accessToken = signAccessToken(String(user._id), user.role);
    const refreshToken = signRefreshToken(String(user._id), user.role);
    user.refreshTokens = [...user.refreshTokens.slice(-4), refreshToken];
    user.lastLoginAt = new Date();
    await user.save();

    res.cookie('travexa_token', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 });
    res.json({
      success: true,
      message: 'Google authentication successful.',
      data: { user: serializeUser(user), accessToken, refreshToken },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/refresh', async (req, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (!refreshToken) {
      res.status(400).json({ success: false, message: 'Refresh token required.' });
      return;
    }
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.sub);
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      res.status(401).json({ success: false, message: 'Invalid refresh token.' });
      return;
    }
    const newAccessToken = signAccessToken(String(user._id), user.role);
    res.json({ success: true, data: { accessToken: newAccessToken } });
  } catch {
    res.status(401).json({ success: false, message: 'Refresh token expired or invalid.' });
  }
});

router.post('/forgot-password', async (req, res: Response): Promise<void> => {
  try {
    const { email } = req.body as { email?: string };
    if (!email) {
      res.status(400).json({ success: false, message: 'Email is required.' });
      return;
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.json({ success: true, message: 'If an account matches that email, a reset token has been generated.' });
      return;
    }
    const resetToken = crypto.randomBytes(16).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    res.json({
      success: true,
      message: 'Password reset token generated.',
      data: {
        devResetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/reset-password', async (req, res: Response): Promise<void> => {
  try {
    const { email, resetToken, newPassword } = req.body as {
      email?: string;
      resetToken?: string;
      newPassword?: string;
    };
    if (!email || !resetToken || !newPassword || newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'Valid email, reset token, and 6+ char password required.' });
      return;
    }
    const user = await User.findOne({
      email: email.toLowerCase(),
      resetToken,
      resetTokenExpiresAt: { $gt: new Date() },
    });
    if (!user) {
      res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
      return;
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetToken = undefined;
    user.resetTokenExpiresAt = undefined;
    user.refreshTokens = [];
    await user.save();

    res.json({ success: true, message: 'Password updated successfully. Please log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/logout', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (req.user && refreshToken) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { refreshTokens: refreshToken } });
    }
    res.clearCookie('travexa_token');
    res.json({ success: true, message: 'Logged out.' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/me', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, data: { user: req.user } });
});

router.put('/profile', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const allowed = ['name', 'phone', 'avatarUrl', 'savedAddresses', 'travelPreferences'];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const updated = await User.findByIdAndUpdate(req.user!._id, updates, { new: true }).select(
      '-passwordHash -refreshTokens -otpCode'
    );
    res.json({ success: true, message: 'Profile updated.', data: { user: updated } });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/travellers', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const list = await Traveller.find({ userId: req.user!._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, data: list });
});

router.post('/travellers', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const item = await Traveller.create({ ...req.body, userId: req.user!._id });
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

router.delete('/travellers/:id', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  await Traveller.findOneAndDelete({ _id: req.params.id, userId: req.user!._id });
  res.json({ success: true, message: 'Traveller removed.' });
});

export default router;
