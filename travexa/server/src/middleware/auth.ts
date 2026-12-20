import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser, UserRoleName } from '../models';

export interface AuthRequest extends Request {
  user?: IUser;
}

const getAccessSecret = (): string => process.env.JWT_SECRET || 'travexa_dev_access_secret_change_in_production_2026';
const getRefreshSecret = (): string =>
  process.env.JWT_REFRESH_SECRET || 'travexa_dev_refresh_secret_change_in_production_2026';

export const signAccessToken = (userId: string, role: UserRoleName): string => {
  return jwt.sign({ sub: userId, role }, getAccessSecret(), {
    expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '1d') as jwt.SignOptions['expiresIn'],
  });
};

export const signRefreshToken = (userId: string, role: UserRoleName): string => {
  return jwt.sign({ sub: userId, role, type: 'refresh' }, getRefreshSecret(), {
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as jwt.SignOptions['expiresIn'],
  });
};

export const verifyRefreshToken = (token: string): { sub: string; role: UserRoleName; type?: string } => {
  return jwt.verify(token, getRefreshSecret()) as { sub: string; role: UserRoleName; type?: string };
};

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.travexa_token;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : cookieToken;

    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
      return;
    }

    const decoded = jwt.verify(token, getAccessSecret()) as { sub: string; role: UserRoleName };
    const user = await User.findById(decoded.sub).select('-passwordHash -refreshTokens -otpCode');
    if (!user || user.status === 'suspended') {
      res.status(401).json({ success: false, message: 'Invalid or suspended user session.' });
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired or invalid token.' });
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.travexa_token;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : cookieToken;
    if (token) {
      const decoded = jwt.verify(token, getAccessSecret()) as { sub: string };
      const user = await User.findById(decoded.sub).select('-passwordHash -refreshTokens -otpCode');
      if (user && user.status === 'active') {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
};

export const authorizeRoles = (...allowedRoles: UserRoleName[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }
    if (req.user.role === 'super_admin' || allowedRoles.includes(req.user.role)) {
      next();
      return;
    }
    res.status(403).json({
      success: false,
      message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
    });
  };
};

export const ADMIN_ROLES: UserRoleName[] = [
  'super_admin',
  'admin',
  'booking_manager',
  'customer_support',
  'finance_manager',
  'content_manager',
];
