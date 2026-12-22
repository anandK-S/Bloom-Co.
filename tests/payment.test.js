const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createOrder, verifyPaymentSignature } = require('../src/razorpay');
const { calculateCartTotal, sanitizeDeliveryNotes } = require('../src/catalog');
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

test('calculateCartTotal computes authoritative prices and rejects invalid items', () => {
  const res = calculateCartTotal([
    { id: 'proteas', qty: 1 },
    { id: 'note', qty: 2 },
  ]);
  assert.equal(res.total, 1299 + 149 * 2);
  assert.equal(res.summary, 'Royal Protea Arrangement x1, Handwritten Wax-Seal Card x2');

  assert.throws(() => calculateCartTotal([{ id: 'fake-item', qty: 1 }]), /Unknown product/);
  assert.throws(() => calculateCartTotal([{ id: 'ribbon', qty: 0 }]), /Invalid quantity/);
  assert.throws(() => calculateCartTotal([]), /Cart is empty/);
});

test('sanitizeDeliveryNotes trims and limits delivery fields', () => {
  const notes = sanitizeDeliveryNotes({
    name: '  Anand   Sharma  ',
    phone: '9876543210',
    address: 'Alkapuri, Vadodara 390007',
    slot: 'Today, Evening (5PM-9PM)',
    giftNote: 'Happy Birthday!',
  });
  assert.equal(notes.customer_name, 'Anand Sharma');
  assert.equal(notes.customer_phone, '9876543210');
  assert.equal(notes.gift_note, 'Happy Birthday!');
});

test('HTTP server locks item prices server-side and ignores tampered client amount', async () => {
  const prevKey = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = '';
  process.env.RAZORPAY_KEY_SECRET = '';

  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Catalog endpoint returns all 9 products
    const prodRes = await fetch(`${baseUrl}/api/products`);
    const prodJson = await prodRes.json();
    assert.equal(prodRes.status, 200);
    assert.equal(prodJson.products.length, 9);

    // Tamper attempt: client sends amount: 1 for a ₹1,299 bouquet + ₹299 truffles
    const orderRes = await fetch(`${baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 1,
        items: [
          { id: 'proteas', qty: 1 },
          { id: 'chocolates', qty: 1 },
        ],
        delivery: {
          name: 'Test Buyer',
          phone: '9999999999',
          address: 'Vadodara 390007',
          slot: 'Today, Evening (5PM-9PM)',
          giftNote: 'Enjoy!',
        },
      }),
    });
    const orderJson = await orderRes.json();
    assert.equal(orderRes.status, 200);
    assert.equal(orderJson.success, true);
    assert.equal(orderJson.amountInRupees, 1598);
    assert.equal(orderJson.order.amount, 159800);
    assert.equal(orderJson.order.notes.customer_name, 'Test Buyer');

    // Verify payment end-to-end
    const verifyRes = await fetch(`${baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: orderJson.order.id,
        razorpay_payment_id: 'pay_demo_1',
        razorpay_signature: 'demo_signature_valid',
      }),
    });
    const verifyJson = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyJson.verified, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (prevKey !== undefined) process.env.RAZORPAY_KEY_ID = prevKey;
    if (prevSecret !== undefined) process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});
