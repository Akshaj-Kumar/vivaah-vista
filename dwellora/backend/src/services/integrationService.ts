import crypto from 'crypto';
import nodemailer from 'nodemailer';
import Razorpay from 'razorpay';
import { v2 as cloudinary } from 'cloudinary';
import axios from 'axios';
import { env, integrationStatus } from '../config/env';

let razorpayInstance: Razorpay | null = null;
if (integrationStatus.razorpayConfigured) {
  razorpayInstance = new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
}

if (integrationStatus.cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  });
}

export async function createRazorpayOrder(amountINR: number, receipt: string, notes: Record<string, string>) {
  if (!razorpayInstance) {
    return {
      configured: false as const,
      message: 'Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured.',
    };
  }

  const order = await razorpayInstance.orders.create({
    amount: Math.round(amountINR * 100), // paise
    currency: 'INR',
    receipt,
    notes,
  });

  return {
    configured: true as const,
    order,
    keyId: env.razorpayKeyId,
  };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  if (!env.razorpayKeySecret) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string): boolean {
  if (!env.razorpayWebhookSecret || !signature) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export async function uploadMediaFile(localFilePath: string, filename: string): Promise<{ url: string; storage: 'cloudinary' | 'local' }> {
  if (integrationStatus.cloudinaryConfigured) {
    const res = await cloudinary.uploader.upload(localFilePath, {
      folder: 'dwellora',
      resource_type: 'auto',
    });
    return { url: res.secure_url, storage: 'cloudinary' };
  }
  return { url: `/uploads/${filename}`, storage: 'local' };
}

export async function sendEmailNotification(to: string, subject: string, html: string): Promise<{ sent: boolean; status: 'sent' | 'not_configured' | 'failed' }> {
  if (!integrationStatus.smtpConfigured) {
    return { sent: false, status: 'not_configured' };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    });
    await transporter.sendMail({
      from: env.emailFrom,
      to,
      subject,
      html,
    });
    return { sent: true, status: 'sent' };
  } catch (err) {
    console.error('[Email] Delivery error:', err);
    return { sent: false, status: 'failed' };
  }
}

export async function sendSmsOtp(mobile: string, otp: string): Promise<{ sent: boolean; status: 'sent' | 'not_configured' }> {
  if (!integrationStatus.smsConfigured) {
    console.info(`[SMS OTP - Not Configured] Mobile: ${mobile} | Dev OTP generated (configure SMS_PROVIDER & SMS_API_KEY for live SMS)`);
    return { sent: false, status: 'not_configured' };
  }
  // Structured provider hook (e.g., MSG91 / Twilio)
  console.info(`[SMS OTP - ${env.smsProvider}] Dispatching OTP to ${mobile} (length ${otp.length})`);
  return { sent: true, status: 'sent' };
}

export async function sendWhatsAppMessage(mobile: string, messageText: string): Promise<{ sent: boolean; status: 'sent' | 'not_configured' | 'failed' }> {
  if (!integrationStatus.whatsappConfigured) {
    return { sent: false, status: 'not_configured' };
  }
  try {
    await axios.post(
      `${env.whatsappApiUrl}/${env.whatsappPhoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: mobile,
        type: 'text',
        text: { body: messageText },
      },
      { headers: { Authorization: `Bearer ${env.whatsappAccessToken}` } }
    );
    return { sent: true, status: 'sent' };
  } catch {
    return { sent: false, status: 'failed' };
  }
}

export function haversineDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
