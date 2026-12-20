import mongoose from 'mongoose';
import { AuditLog, Notification, User } from '../models';
import { sendEmailNotification, sendWhatsAppMessage } from './integrationService';

export async function logAudit(params: {
  actorId?: string | mongoose.Types.ObjectId;
  actorRole: string;
  action: string;
  targetCollection: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  await AuditLog.create({
    actorId: params.actorId,
    actorRole: params.actorRole,
    action: params.action,
    targetCollection: params.targetCollection,
    targetId: params.targetId,
    details: params.details || {},
    ipAddress: params.ipAddress,
  });
}

export async function dispatchNotification(params: {
  userId: string | mongoose.Types.ObjectId;
  category: 'booking' | 'payment' | 'refund' | 'verification' | 'contract' | 'promo' | 'system';
  title: string;
  message: string;
  actionUrl?: string;
  sendEmail?: boolean;
  sendWhatsApp?: boolean;
}): Promise<void> {
  await Notification.create({
    userId: params.userId,
    channel: 'in_app',
    category: params.category,
    title: params.title,
    message: params.message,
    actionUrl: params.actionUrl,
    deliveryStatus: 'sent',
  });

  if (params.sendEmail || params.sendWhatsApp) {
    const user = await User.findById(params.userId).select('email mobile fullName');
    if (user) {
      if (params.sendEmail) {
        const res = await sendEmailNotification(
          user.email,
          `[DWELLORA] ${params.title}`,
          `<div style="font-family:sans-serif"><h2>${params.title}</h2><p>Hi ${user.fullName},</p><p>${params.message}</p><p>— Team DWELLORA</p></div>`
        );
        await Notification.create({
          userId: params.userId,
          channel: 'email',
          category: params.category,
          title: params.title,
          message: params.message,
          deliveryStatus: res.status,
        });
      }
      if (params.sendWhatsApp) {
        const wa = await sendWhatsAppMessage(user.mobile, `DWELLORA: ${params.title} - ${params.message}`);
        await Notification.create({
          userId: params.userId,
          channel: 'whatsapp',
          category: params.category,
          title: params.title,
          message: params.message,
          deliveryStatus: wa.status,
        });
      }
    }
  }
}
