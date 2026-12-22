const crypto = require('node:crypto');

const RAZORPAY_API_BASE = 'https://api.razorpay.com/v1';

/**
 * Determine current operating mode based on configured Razorpay keys.
 */
function getGatewayMode(keyId, keySecret) {
  if (!keyId || !keySecret) return 'demo';
  if (keyId.startsWith('rzp_live_')) return 'live';
  return 'test';
}

/**
 * Create a Razorpay order (or a simulated order in demo mode).
 */
async function createOrder({ amountInRupees, currency = 'INR', receipt, notes = {}, keyId, keySecret }) {
  const numericAmount = Number(amountInRupees);
  if (!Number.isFinite(numericAmount) || numericAmount < 1) {
    throw new Error('Amount must be at least 1 INR');
  }

  const amountInPaise = Math.round(numericAmount * 100);
  const mode = getGatewayMode(keyId, keySecret);

  if (mode === 'demo') {
    return {
      mode: 'demo',
      order: {
        id: `order_demo_${crypto.randomBytes(6).toString('hex')}`,
        amount: amountInPaise,
        currency,
        receipt: receipt || `rcpt_${Date.now()}`,
        status: 'created',
        notes,
      },
    };
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch(`${RAZORPAY_API_BASE}/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.description || 'Failed to create Razorpay order';
    throw new Error(errMsg);
  }

  return { mode, order: data };
}

/**
 * Verify Razorpay checkout signature using HMAC-SHA256.
 */
function verifyPaymentSignature({ orderId, paymentId, signature, keySecret }) {
  if (!orderId || !paymentId || !signature) {
    return false;
  }

  // Demo mode verification
  if (orderId.startsWith('order_demo_') && signature === 'demo_signature_valid') {
    return true;
  }

  if (!keySecret) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(String(signature), 'utf8');

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Verify Razorpay webhook payload signature.
 */
function verifyWebhookSignature({ rawBody, signature, webhookSecret }) {
  if (!rawBody || !signature || !webhookSecret) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(String(signature), 'utf8');

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

module.exports = {
  getGatewayMode,
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
};
