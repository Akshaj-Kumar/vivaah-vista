import crypto from "crypto";
import Stripe from "stripe";
import Razorpay from "razorpay";
import { env } from "../config/env";
import { roundCurrencyAmount } from "./currencyService";

export function isStripeConfigured(): boolean {
  return Boolean(env.stripeSecretKey && env.stripeSecretKey.startsWith("sk_"));
}

export function isRazorpayConfigured(): boolean {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

const stripeClient = isStripeConfigured() ? new Stripe(env.stripeSecretKey) : null;
const razorpayClient = isRazorpayConfigured()
  ? new Razorpay({ key_id: env.razorpayKeyId, key_secret: env.razorpayKeySecret })
  : null;

const STRIPE_CURRENCIES = new Set(["USD", "EUR", "GBP", "CAD", "AUD", "SGD", "JPY", "AED", "SAR", "MXN", "CHF", "INR"]);
const RAZORPAY_CURRENCIES = new Set(["INR", "USD"]);

export function resolvePaymentCurrency(
  gateway: "stripe" | "razorpay" | "sandbox",
  requestedCurrency: string
): { paymentCurrency: string; convertedRequired: boolean; gatewayMode: "live_or_test_api" | "sandbox_simulation" } {
  const reqCurr = requestedCurrency.toUpperCase();
  if (gateway === "razorpay") {
    const supported = RAZORPAY_CURRENCIES.has(reqCurr) ? reqCurr : "INR";
    return {
      paymentCurrency: supported,
      convertedRequired: supported !== reqCurr,
      gatewayMode: isRazorpayConfigured() ? "live_or_test_api" : "sandbox_simulation",
    };
  }
  if (gateway === "stripe") {
    const supported = STRIPE_CURRENCIES.has(reqCurr) ? reqCurr : "USD";
    return {
      paymentCurrency: supported,
      convertedRequired: supported !== reqCurr,
      gatewayMode: isStripeConfigured() ? "live_or_test_api" : "sandbox_simulation",
    };
  }
  return {
    paymentCurrency: reqCurr,
    convertedRequired: false,
    gatewayMode: "sandbox_simulation",
  };
}

function toMinorUnits(amount: number, currency: string): number {
  const zeroDecimal = new Set(["JPY", "VND", "IDR"]);
  if (zeroDecimal.has(currency.toUpperCase())) return Math.round(amount);
  return Math.round(amount * 100);
}

export async function createPaymentIntentOrOrder(params: {
  gateway: "stripe" | "razorpay" | "sandbox";
  amountInPaymentCurrency: number;
  paymentCurrency: string;
  orderNumber: string;
  orderId: string;
  customerEmail: string;
  idempotencyKey: string;
}) {
  const rounded = roundCurrencyAmount(params.amountInPaymentCurrency, params.paymentCurrency);

  if (params.gateway === "stripe" && stripeClient) {
    const intent = await stripeClient.paymentIntents.create(
      {
        amount: toMinorUnits(rounded, params.paymentCurrency),
        currency: params.paymentCurrency.toLowerCase(),
        receipt_email: params.customerEmail,
        metadata: { orderId: params.orderId, orderNumber: params.orderNumber },
        automatic_payment_methods: { enabled: true },
      },
      { idempotencyKey: params.idempotencyKey }
    );
    return {
      mode: "stripe_api",
      gatewayOrderId: intent.id,
      gatewayPaymentId: intent.id,
      clientSecret: intent.client_secret,
      amount: rounded,
      currency: params.paymentCurrency,
    };
  }

  if (params.gateway === "razorpay" && razorpayClient) {
    const rzpOrder = await razorpayClient.orders.create({
      amount: toMinorUnits(rounded, params.paymentCurrency),
      currency: params.paymentCurrency,
      receipt: params.orderNumber,
      notes: { orderId: params.orderId },
    });
    return {
      mode: "razorpay_api",
      gatewayOrderId: rzpOrder.id,
      gatewayPaymentId: rzpOrder.id,
      keyId: env.razorpayKeyId,
      amount: rounded,
      currency: params.paymentCurrency,
    };
  }

  // Sandbox simulation when gateway keys are not provided in .env
  const simId = `sim_${params.gateway}_${crypto.randomBytes(6).toString("hex")}`;
  return {
    mode: "sandbox_simulation",
    gatewayOrderId: simId,
    gatewayPaymentId: simId,
    clientSecret: `sandbox_secret_${simId}`,
    amount: rounded,
    currency: params.paymentCurrency,
    note: `Running in labeled Sandbox Mode (${params.gateway.toUpperCase()} keys not configured in .env).`,
  };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  if (!env.razorpayKeySecret) return false;
  const body = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac("sha256", env.razorpayKeySecret).update(body).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyStripeWebhook(rawBody: Buffer, signatureHeader: string): Stripe.Event | null {
  if (!stripeClient || !env.stripeWebhookSecret) return null;
  return stripeClient.webhooks.constructEvent(rawBody, signatureHeader, env.stripeWebhookSecret);
}

export function verifyRazorpayWebhook(rawBody: string, signatureHeader: string): boolean {
  if (!env.razorpayWebhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", env.razorpayWebhookSecret)
    .update(rawBody)
    .digest("hex");
  return expected === signatureHeader;
}
