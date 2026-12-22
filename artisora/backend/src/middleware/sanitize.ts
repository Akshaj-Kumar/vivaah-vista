import { Request, Response, NextFunction } from "express";

function cleanValue(val: unknown): unknown {
  if (typeof val === "string") {
    return val.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "").trim();
  }
  if (Array.isArray(val)) {
    return val.map(cleanValue);
  }
  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      // Prevent MongoDB operator injection ($gt, $where, etc.) and prototype pollution
      if (k.startsWith("$") || k.includes(".") || k === "__proto__" || k === "constructor" || k === "prototype") {
        continue;
      }
      out[k] = cleanValue(v);
    }
    return out;
  }
  return val;
}

export function sanitizeInputs(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    req.body = cleanValue(req.body);
  }
  if (req.query && typeof req.query === "object") {
    const cleaned = cleanValue(req.query) as Record<string, unknown>;
    for (const key of Object.keys(req.query)) {
      if (!(key in cleaned)) {
        delete req.query[key];
      }
    }
  }
  next();
}
