import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/User";

export type UserRole = "super_admin" | "admin" | "seller" | "customer" | "support_staff";

export interface AuthPayload {
  userId: string;
  role: UserRole;
  email: string;
}

export interface AuthRequest extends Request {
  user?: {
    _id: string;
    email: string;
    fullName: string;
    role: UserRole;
    isVerified: boolean;
    status: string;
    countryCode: string;
    preferredCurrency: string;
    preferredLanguage: string;
  };
}

export function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.artisora_access_token) {
    return req.cookies.artisora_access_token;
  }
  return null;
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      res.status(401).json({ success: false, message: "Authentication required" });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const user = await User.findById(decoded.userId).select("-passwordHash -refreshTokens");
    if (!user) {
      res.status(401).json({ success: false, message: "Account not found" });
      return;
    }
    if (user.status === "suspended" || user.status === "banned") {
      res.status(403).json({ success: false, message: "Account is suspended. Please contact support." });
      return;
    }

    req.user = {
      _id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      role: user.role as UserRole,
      isVerified: user.isVerified,
      status: user.status,
      countryCode: user.countryCode || "US",
      preferredCurrency: user.preferredCurrency || "USD",
      preferredLanguage: user.preferredLanguage || "en",
    };
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired session token" });
  }
}

export async function optionalAuthenticate(req: AuthRequest, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next();
      return;
    }
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const user = await User.findById(decoded.userId).select("-passwordHash -refreshTokens");
    if (user && user.status === "active") {
      req.user = {
        _id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        role: user.role as UserRole,
        isVerified: user.isVerified,
        status: user.status,
        countryCode: user.countryCode || "US",
        preferredCurrency: user.preferredCurrency || "USD",
        preferredLanguage: user.preferredLanguage || "en",
      };
    }
  } catch {
    // Ignore invalid optional tokens so guest browsing proceeds cleanly
  }
  next();
}

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Authentication required" });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
      return;
    }
    next();
  };
}
