import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || '',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',

  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dwellora_dev_access_secret_key_change_in_prod_32',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dwellora_dev_refresh_secret_key_change_in_prod_32',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  adminInitName: process.env.ADMIN_INIT_NAME || 'DWELLORA Super Admin',
  adminInitEmail: process.env.ADMIN_INIT_EMAIL || 'admin@dwellora.in',
  adminInitMobile: process.env.ADMIN_INIT_MOBILE || '+919999900001',
  adminInitPassword: process.env.ADMIN_INIT_PASSWORD || 'ChangeMe@Dwellora2026',

  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',

  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',

  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',

  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@dwellora.in',

  smsProvider: process.env.SMS_PROVIDER || '',
  smsApiKey: process.env.SMS_API_KEY || '',
  smsSenderId: process.env.SMS_SENDER_ID || 'DWELRA',

  whatsappApiUrl: process.env.WHATSAPP_API_URL || '',
  whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
  whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
};

export const integrationStatus = {
  razorpayConfigured: Boolean(env.razorpayKeyId && env.razorpayKeySecret),
  razorpayWebhookConfigured: Boolean(env.razorpayWebhookSecret),
  googleMapsConfigured: Boolean(env.googleMapsApiKey),
  cloudinaryConfigured: Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret),
  smtpConfigured: Boolean(env.smtpHost && env.smtpUser && env.smtpPass),
  smsConfigured: Boolean(env.smsProvider && env.smsApiKey),
  whatsappConfigured: Boolean(env.whatsappApiUrl && env.whatsappAccessToken),
};
