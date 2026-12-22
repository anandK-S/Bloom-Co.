const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createOrder, verifyPaymentSignature } = require('../src/razorpay');
const { createServer } = require('../src/server');

test('createOrder works in demo mode when keys are absent', async () => {
  const result = await createOrder({ amountInRupees: 499, keyId: '', keySecret: '' });
  assert.equal(result.mode, 'demo');
  assert.equal(result.order.amount, 49900);
  assert.ok(result.order.id.startsWith('order_demo_'));
});

test('verifyPaymentSignature validates genuine HMAC-SHA256 signature', () => {
  const secret = 'test_secret_123';
  const orderId = 'order_abc123';
  const paymentId = 'pay_xyz789';
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyPaymentSignature({ orderId, paymentId, signature, keySecret: secret }),
    true
  );
  assert.equal(
    verifyPaymentSignature({ orderId, paymentId, signature: 'wrong_sig', keySecret: secret }),
    false
  );
});

test('HTTP server creates and verifies demo payment end-to-end', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const orderRes = await fetch(`${baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 250 }),
    });
    const orderJson = await orderRes.json();
    assert.equal(orderRes.status, 200);
    assert.equal(orderJson.success, true);
    assert.equal(orderJson.order.amount, 25000);

    const sig =
      orderJson.mode === 'demo'
        ? 'demo_signature_valid'
        : crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${orderJson.order.id}|pay_demo_1`)
            .digest('hex');

    const verifyRes = await fetch(`${baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: orderJson.order.id,
        razorpay_payment_id: 'pay_demo_1',
        razorpay_signature: sig,
      }),
    });
    const verifyJson = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyJson.verified, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
