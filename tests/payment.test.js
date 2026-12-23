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

test('calculateCartTotal computes rose colours, sunflower sizes, designs, wraps & extras', () => {
  // Roses base 649 + blush pink (+40) + round (+99) + sage mist (+39) + babys-breath (+99) + eucalyptus (+79) = 1005
  const roseRes = calculateCartTotal([
    {
      id: 'roses',
      qty: 1,
      options: {
        color: 'pink',
        design: 'round',
        wrap: 'sage-mist',
        extras: ['babys-breath', 'eucalyptus'],
      },
    },
  ]);
  assert.equal(roseRes.total, 1005);

  // Sunflowers grand (1149) + hand-tied (0) + kraft-linen (0) = 1149
  const sunRes = calculateCartTotal([
    {
      id: 'sunflowers',
      qty: 1,
      options: { size: 'grand', design: 'hand-tied', wrap: 'kraft-linen' },
    },
  ]);
  assert.equal(sunRes.total, 1149);

  assert.throws(() => calculateCartTotal([{ id: 'roses', qty: 1, options: { color: 'neon' } }]), /Unknown rose colour/);
  assert.throws(() => calculateCartTotal([{ id: 'sunflowers', qty: 1, options: { size: 'mega' } }]), /Unknown bouquet size/);
  assert.throws(() => calculateCartTotal([{ id: 'fake-item', qty: 1 }]), /Unknown product/);
  assert.throws(() => calculateCartTotal([{ id: 'ribbon', qty: 0 }]), /Invalid quantity/);
  assert.throws(() => calculateCartTotal([]), /Cart is empty/);
});

test('calculateCartTotal computes custom bouquet price authoritatively', () => {
  // base fee 99 + 2 red roses (65*2=130) + 1 sunflower (80) + hatbox (349) + blush-tissue (39) + satin-sage (29) + fern (59) = 785
  const res = calculateCartTotal([
    {
      id: 'custom-bouquet',
      qty: 1,
      custom: {
        stems: [
          { id: 'stem-rose', qty: 2 },
          { id: 'stem-sunflower', qty: 1 },
        ],
        roseColor: 'red',
        design: 'hatbox',
        wrap: 'blush-tissue',
        ribbon: 'satin-sage',
        extras: ['fern'],
      },
    },
  ]);
  assert.equal(res.total, 785);
  assert.throws(
    () => calculateCartTotal([{ id: 'custom-bouquet', qty: 1, custom: { stems: [] } }]),
    /at least 1 stem/
  );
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

test('HTTP server serves full catalog and locks prices against tampering', async () => {
  const prevKey = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = '';
  process.env.RAZORPAY_KEY_SECRET = '';

  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const catRes = await fetch(`${baseUrl}/api/catalog`);
    const catJson = await catRes.json();
    assert.equal(catRes.status, 200);
    assert.equal(catJson.collections.length, 8);
    assert.equal(catJson.products.length, 11);
    assert.equal(catJson.options.roseColors.length, 5);
    assert.equal(catJson.options.sunflowerSizes.length, 3);

    // Tamper attempt: client sends amount: 1 for custom bouquet + chocolates
    const orderRes = await fetch(`${baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: 1,
        items: [
          {
            id: 'custom-bouquet',
            qty: 1,
            custom: {
              stems: [{ id: 'stem-tulip', qty: 3 }], // 99 + 75*3 = 324
              design: 'hand-tied',
              wrap: 'kraft-linen',
              ribbon: 'satin-cream',
              extras: [],
            },
          },
          { id: 'chocolates', qty: 1 }, // +299 = 623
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
    assert.equal(orderJson.amountInRupees, 623);
    assert.equal(orderJson.order.amount, 62300);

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
