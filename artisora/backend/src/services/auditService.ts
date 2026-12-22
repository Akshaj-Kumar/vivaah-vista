import { AdminLog } from "../models";

export async function recordAuditLog(params: {
  actorId?: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await AdminLog.create({
      actorId: params.actorId,
      actorEmail: params.actorEmail,
      actorRole: params.actorRole,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      details: params.details || {},
      ipAddress: params.ipAddress,
    });
  } catch (err) {
    console.warn("[AuditLog] Failed to record log:", (err as Error).message);
  }
}
