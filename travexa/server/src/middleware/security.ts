import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../models';
import type { AuthRequest } from './auth';

const sanitizeValue = (val: unknown): unknown => {
  if (typeof val === 'string') {
    return val.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').trim();
  }
  if (Array.isArray(val)) {
    return val.map(sanitizeValue);
  }
  if (val && typeof val === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      // Prevent NoSQL operator injection keys starting with $ or containing .
      if (k.startsWith('$') || k.includes('.')) continue;
      clean[k] = sanitizeValue(v);
    }
    return clean;
  }
  return val;
};

export const sanitizeRequest = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const sanitized = sanitizeValue(req.query) as Record<string, unknown>;
    Object.keys(req.query).forEach((k) => {
      if (!(k in sanitized)) {
        delete (req.query as Record<string, unknown>)[k];
      }
    });
  }
  next();
};

export const logAudit = async (
  req: AuthRequest,
  action: string,
  resourceType: string,
  resourceId?: string,
  details?: Record<string, unknown>
): Promise<void> => {
  try {
    await AuditLog.create({
      actorId: req.user?._id,
      actorEmail: req.user?.email || 'anonymous',
      actorRole: req.user?.role || 'guest',
      action,
      resourceType,
      resourceId,
      ipAddress: req.ip,
      details,
    });
  } catch {
    // Non-blocking audit logging
  }
};

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error('[API Error]', err);
  const statusCode = (err as Error & { statusCode?: number }).statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};
