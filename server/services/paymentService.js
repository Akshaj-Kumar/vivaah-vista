const crypto = require('crypto');
const Razorpay = require('razorpay');

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  if (keyId.startsWith('rzp_') && keySecret && !keyId.includes('your_key')) {
    return {
      instance: new Razorpay({ key_id: keyId, key_secret: keySecret }),
      isLiveGatewayConfigured: true,
      keyId,
      keySecret,
    };
  }
  return {
    instance: null,
    isLiveGatewayConfigured: false,
    keyId: 'rzp_test_demo_vivaah_vista',
    keySecret: process.env.RAZORPAY_KEY_SECRET || 'demo_test_secret_vivaah_vista',
  };
}

async function createRazorpayTestOrder({ amountInINR, receipt, notes = {} }) {
  const client = getRazorpayClient();
  const amountPaise = Math.round(Number(amountInINR) * 100);

  if (client.isLiveGatewayConfigured && client.instance) {
    const order = await client.instance.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes,
    });
    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: client.keyId,
      isSimulatedTestMode: false,
    };
  }

  // Deterministic TEST MODE order fallback when Razorpay sandbox keys aren't configured
  const orderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
  return {
    orderId,
    amount: amountPaise,
    currency: 'INR',
    keyId: client.keyId,
    isSimulatedTestMode: true,
  };
}

function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  const { keySecret } = getRazorpayClient();
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

function generateTestSignature({ orderId, paymentId }) {
  const { keySecret } = getRazorpayClient();
  return crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function verifyRazorpayWebhookSignature(rawBody, signatureHeader) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'demo_webhook_secret';
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return expected === signatureHeader;
}

module.exports = {
  createRazorpayTestOrder,
  verifyRazorpaySignature,
  generateTestSignature,
  verifyRazorpayWebhookSignature,
};
