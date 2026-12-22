import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { z } from "zod";
import { User, Cart, CartItem } from "../models";
import { env } from "../config/env";
import { authenticate, AuthRequest } from "../middleware/auth";
import { authRateLimiter } from "../middleware/rateLimiter";
import { validateBody } from "../middleware/validate";
import { AppError } from "../middleware/errorHandler";
import { sendEmail, createInAppNotification } from "../services/emailService";
import { recordAuditLog } from "../services/auditService";

const router = Router();

const registerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  countryCode: z.string().length(2).optional(),
  preferredCurrency: z.string().length(3).optional(),
  preferredLanguage: z.string().min(2).max(5).optional(),
  newsletterOptIn: z.boolean().optional(),
  guestSessionId: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  guestSessionId: z.string().optional(),
});

function issueTokens(userId: string, role: string, email: string) {
  const accessToken = jwt.sign({ userId, role, email }, env.jwtSecret, {
    expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions["expiresIn"],
  });
  const refreshToken = jwt.sign({ userId, role, email }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions["expiresIn"],
  });
  return { accessToken, refreshToken };
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie("artisora_access_token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.cookie("artisora_refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

async function mergeGuestCartIntoUser(guestSessionId: string | undefined, userId: string) {
  if (!guestSessionId) return;
  const guestCart = await Cart.findOne({ guestSessionId });
  if (!guestCart) return;

  let userCart = await Cart.findOne({ userId });
  if (!userCart) {
    guestCart.userId = userId as any;
    guestCart.guestSessionId = undefined;
    await guestCart.save();
    return;
  }

  const guestItems = await CartItem.find({ cartId: guestCart._id });
  for (const gItem of guestItems) {
    const existing = await CartItem.findOne({
      cartId: userCart._id,
      productId: gItem.productId,
      selectedSize: gItem.selectedSize,
      selectedColor: gItem.selectedColor,
      savedForLater: gItem.savedForLater,
    });
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + gItem.quantity);
      await existing.save();
      await gItem.deleteOne();
    } else {
      gItem.cartId = userCart._id;
      await gItem.save();
    }
  }
  await guestCart.deleteOne();
}

router.post(
  "/register",
  authRateLimiter,
  validateBody(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body;
      const existing = await User.findOne({ email: body.email.toLowerCase() });
      if (existing) {
        throw new AppError("An account with this email already exists.", 409);
      }

      const passwordHash = await bcrypt.hash(body.password, 12);
      const verificationToken = crypto.randomBytes(24).toString("hex");
      const user = await User.create({
        fullName: body.fullName,
        email: body.email.toLowerCase(),
        passwordHash,
        role: "customer",
        isVerified: false,
        verificationToken,
        verificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        countryCode: body.countryCode || "US",
        preferredCurrency: body.preferredCurrency || "USD",
        preferredLanguage: body.preferredLanguage || "en",
        newsletterOptIn: Boolean(body.newsletterOptIn),
      });

      const { accessToken, refreshToken } = issueTokens(user._id.toString(), user.role, user.email);
      user.refreshTokens.push(refreshToken);
      await user.save();

      await mergeGuestCartIntoUser(body.guestSessionId, user._id.toString());

      const verifyUrl = `${env.clientUrl}/login?verifyToken=${verificationToken}`;
      await sendEmail({
        to: user.email,
        subject: "Welcome to ARTISORA — Verify Your Account",
        html: `<p>Welcome ${user.fullName},</p><p>Verify your email to unlock international artisan acquisitions: <a href="${verifyUrl}">Verify Email</a></p>`,
      });

      await createInAppNotification({
        userId: user._id.toString(),
        title: "Welcome to ARTISORA",
        message: "Explore handcrafted treasures from 20+ countries. Use WELCOME10 for 10% off.",
        type: "system",
        link: "/shop",
      });

      setAuthCookies(res, accessToken, refreshToken);
      res.status(201).json({
        success: true,
        message: "Account registered successfully.",
        data: {
          accessToken,
          verificationPreviewToken: env.nodeEnv !== "production" ? verificationToken : undefined,
          user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            countryCode: user.countryCode,
            preferredCurrency: user.preferredCurrency,
            preferredLanguage: user.preferredLanguage,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/login",
  authRateLimiter,
  validateBody(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, guestSessionId } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !user.passwordHash) {
        throw new AppError("Invalid email or password.", 401);
      }
      if (user.status === "suspended" || user.status === "banned") {
        throw new AppError("Your account has been suspended. Please contact support.", 403);
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new AppError("Invalid email or password.", 401);
      }

      const { accessToken, refreshToken } = issueTokens(user._id.toString(), user.role, user.email);
      user.refreshTokens = [...user.refreshTokens.slice(-4), refreshToken];
      user.lastLoginAt = new Date();
      await user.save();

      await mergeGuestCartIntoUser(guestSessionId, user._id.toString());
      await recordAuditLog({
        actorId: user._id.toString(),
        actorEmail: user.email,
        actorRole: user.role,
        action: "USER_LOGIN",
        targetType: "User",
        targetId: user._id.toString(),
        ipAddress: req.ip,
      });

      setAuthCookies(res, accessToken, refreshToken);
      res.json({
        success: true,
        data: {
          accessToken,
          user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            countryCode: user.countryCode,
            preferredCurrency: user.preferredCurrency,
            preferredLanguage: user.preferredLanguage,
            avatarUrl: user.avatarUrl,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post("/logout", async (req: Request, res: Response) => {
  res.clearCookie("artisora_access_token");
  res.clearCookie("artisora_refresh_token");
  const refresh = req.cookies?.artisora_refresh_token;
  if (refresh) {
    await User.updateOne({ refreshTokens: refresh }, { $pull: { refreshTokens: refresh } });
  }
  res.json({ success: true, message: "Logged out cleanly." });
});

router.get("/me", authenticate, async (req: AuthRequest, res: Response) => {
  res.json({ success: true, data: { user: req.user } });
});

router.post("/verify-email", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = String(req.body?.token || "");
    if (!token) throw new AppError("Verification token is required.", 400);

    const user = await User.findOne({
      verificationToken: token,
      verificationExpires: { $gt: new Date() },
    });
    if (!user) throw new AppError("Invalid or expired verification token.", 400);

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    await user.save();

    res.json({ success: true, message: "Email verified successfully." });
  } catch (err) {
    next(err);
  }
});

router.post("/forgot-password", authRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = String(req.body?.email || "").toLowerCase().trim();
    const user = await User.findOne({ email });
    if (!user) {
      // Do not reveal account existence
      res.json({ success: true, message: "If an account exists for that email, a reset link has been sent." });
      return;
    }

    const token = crypto.randomBytes(24).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetLink = `${env.clientUrl}/forgot-password?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: "ARTISORA Password Reset Request",
      html: `<p>Click to reset your ARTISORA password (valid 1 hour): <a href="${resetLink}">${resetLink}</a></p>`,
    });

    res.json({
      success: true,
      message: "If an account exists for that email, a reset link has been sent.",
      devResetToken: env.nodeEnv !== "production" ? token : undefined,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/reset-password", authRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = String(req.body?.token || "");
    const newPassword = String(req.body?.password || "");
    if (!token || newPassword.length < 8) {
      throw new AppError("Valid reset token and password (min 8 chars) are required.", 400);
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });
    if (!user) throw new AppError("Invalid or expired password reset token.", 400);

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokens = [];
    await user.save();

    res.json({ success: true, message: "Password updated. You may now sign in." });
  } catch (err) {
    next(err);
  }
});

router.get("/google", (_req: Request, res: Response) => {
  if (!env.googleClientId) {
    res.status(501).json({
      success: false,
      configured: false,
      message:
        "Google OAuth requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env. Please sign in with email/password or configure OAuth credentials.",
    });
    return;
  }
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: `${env.clientUrl}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
  });
  res.json({ success: true, configured: true, authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

export default router;
