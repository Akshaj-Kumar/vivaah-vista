import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  channel: 'in_app' | 'email' | 'sms' | 'whatsapp';
  category: 'booking' | 'payment' | 'refund' | 'verification' | 'contract' | 'promo' | 'system';
  title: string;
  message: string;
  actionUrl?: string;
  isRead: boolean;
  deliveryStatus: 'queued' | 'sent' | 'not_configured' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    channel: { type: String, enum: ['in_app', 'email', 'sms', 'whatsapp'], default: 'in_app' },
    category: {
      type: String,
      enum: ['booking', 'payment', 'refund', 'verification', 'contract', 'promo', 'system'],
      default: 'system',
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    actionUrl: String,
    isRead: { type: Boolean, default: false, index: true },
    deliveryStatus: {
      type: String,
      enum: ['queued', 'sent', 'not_configured', 'failed'],
      default: 'sent',
    },
  },
  { timestamps: true, collection: 'Notifications' }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
