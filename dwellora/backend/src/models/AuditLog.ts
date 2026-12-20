import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditLog extends Document {
  actorId?: mongoose.Types.ObjectId;
  actorRole: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  details: Record<string, unknown>;
  ipAddress?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true, index: true },
    targetCollection: { type: String, required: true },
    targetId: String,
    details: { type: Schema.Types.Mixed, default: {} },
    ipAddress: String,
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'AuditLogs' }
);

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
