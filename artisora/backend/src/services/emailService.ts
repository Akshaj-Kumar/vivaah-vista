import nodemailer from "nodemailer";
import axios from "axios";
import { env } from "../config/env";
import { Notification } from "../models";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<{ delivered: boolean; mode: string }> {
  if (env.resendApiKey) {
    try {
      await axios.post(
        "https://api.resend.com/emails",
        {
          from: env.emailFrom,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
          text: payload.text,
        },
        { headers: { Authorization: `Bearer ${env.resendApiKey}` }, timeout: 5000 }
      );
      return { delivered: true, mode: "resend" };
    } catch (err) {
      console.warn("[Email] Resend delivery error:", (err as Error).message);
    }
  }

  if (env.smtpHost && env.smtpUser && env.smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpPort === 465,
        auth: { user: env.smtpUser, pass: env.smtpPass },
      });
      await transporter.sendMail({
        from: env.emailFrom,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });
      return { delivered: true, mode: "smtp" };
    } catch (err) {
      console.warn("[Email] SMTP delivery error:", (err as Error).message);
    }
  }

  console.log(`[Email-Log Fallback] To: ${payload.to} | Subject: ${payload.subject}`);
  return { delivered: false, mode: "dev-console-fallback" };
}

export async function createInAppNotification(params: {
  userId: string;
  title: string;
  message: string;
  type: "order" | "payment" | "shipping" | "seller" | "promo" | "system";
  link?: string;
}) {
  return Notification.create({
    userId: params.userId,
    title: params.title,
    message: params.message,
    type: params.type,
    link: params.link,
  });
}
