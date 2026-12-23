const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {
  getGatewayMode,
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
} = require('./razorpay');
const {
  CATALOG,
  getFullCatalogPayload,
  calculateCartTotal,
  sanitizeDeliveryNotes,
} = require('./catalog');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(__dirname, '..', '.env'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function getConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  return {
    port: Number(process.env.PORT || 4000),
    allowedOrigin: process.env.ALLOWED_ORIGIN || '*',
    brandName: process.env.BRAND_NAME || 'Your Brand Name',
    brandDescription: process.env.BRAND_DESCRIPTION || 'Secure Digital Payment',
    themeColor: process.env.THEME_COLOR || '#5c715e',
    whatsappNumber: (process.env.WHATSAPP_NUMBER || '').replace(/[^\d]/g, ''),
    keyId,
    keySecret,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    mode: getGatewayMode(keyId, keySecret),
  };
}

function sendJson(res, statusCode, payload, allowedOrigin = '*') {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-razorpay-signature',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStaticFile(reqPath, res) {
  const publicDir = path.join(__dirname, '..', 'public');
  const safePath = reqPath === '/' ? '/index.html' : reqPath;
  const fullPath = path.normalize(path.join(publicDir, safePath));

  if (!fullPath.startsWith(publicDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(fullPath);
  const headers = { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' };
  if (safePath.startsWith('/images/')) {
    headers['Cache-Control'] = 'public, max-age=86400';
  }
  res.writeHead(200, headers);
  fs.createReadStream(fullPath).pipe(res);
}

function createServer() {
  return http.createServer(async (req, res) => {
    const cfg = getConfig();
    const urlPath = (req.url || '/').split('?')[0];

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': cfg.allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, x-razorpay-signature',
      });
      res.end();
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/health') {
      sendJson(
        res,
        200,
        { ok: true, mode: cfg.mode, uptimeSec: Math.floor(process.uptime()) },
        cfg.allowedOrigin
      );
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/products') {
      sendJson(res, 200, { success: true, products: CATALOG }, cfg.allowedOrigin);
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/catalog') {
      sendJson(res, 200, { success: true, ...getFullCatalogPayload() }, cfg.allowedOrigin);
      return;
    }

    if (req.method === 'GET' && urlPath === '/api/config') {
      sendJson(
        res,
        200,
        {
          mode: cfg.mode,
          keyId: cfg.keyId || null,
          brandName: cfg.brandName,
          brandDescription: cfg.brandDescription,
          themeColor: cfg.themeColor,
          whatsappNumber: cfg.whatsappNumber || null,
        },
        cfg.allowedOrigin
      );
      return;
    }

    if (req.method === 'POST' && urlPath === '/api/create-order') {
      try {
        const raw = await readBody(req);
        const body = raw ? JSON.parse(raw) : {};

        let authoritativeAmount = body.amount;
        let summary = '';
        let orderNotes = {};

        // Server-side price lock: when cart items are provided, ALWAYS compute
        // total from src/catalog.js and ignore any client-supplied amount.
        if (Array.isArray(body.items) && body.items.length > 0) {
          const calc = calculateCartTotal(body.items);
          authoritativeAmount = calc.total;
          summary = calc.summary;
          orderNotes = {
            items: summary.slice(0, 240),
            ...sanitizeDeliveryNotes(body.delivery || {}),
          };
        } else if (body.notes && typeof body.notes === 'object') {
          orderNotes = sanitizeDeliveryNotes({
            name: body.notes.name,
            phone: body.notes.phone,
            address: body.notes.address,
            slot: body.notes.slot,
            giftNote: body.notes.giftNote,
          });
          if (typeof body.notes.itemName === 'string') {
            orderNotes.items = body.notes.itemName.slice(0, 240);
          }
        }

        const result = await createOrder({
          amountInRupees: authoritativeAmount,
          currency: body.currency || 'INR',
          receipt: body.receipt,
          notes: orderNotes,
          keyId: cfg.keyId,
          keySecret: cfg.keySecret,
        });

        sendJson(
          res,
          200,
          {
            success: true,
            mode: result.mode,
            keyId: cfg.keyId || null,
            brandName: cfg.brandName,
            brandDescription: cfg.brandDescription,
            themeColor: cfg.themeColor,
            amountInRupees: authoritativeAmount,
            summary: summary || undefined,
            order: result.order,
          },
          cfg.allowedOrigin
        );
      } catch (err) {
        sendJson(res, 400, { success: false, error: err.message }, cfg.allowedOrigin);
      }
      return;
    }

    if (req.method === 'POST' && urlPath === '/api/verify-payment') {
      try {
        const raw = await readBody(req);
        const body = raw ? JSON.parse(raw) : {};
        const valid = verifyPaymentSignature({
          orderId: body.razorpay_order_id,
          paymentId: body.razorpay_payment_id,
          signature: body.razorpay_signature,
          keySecret: cfg.keySecret,
        });

        if (!valid) {
          sendJson(res, 400, { success: false, verified: false, error: 'Invalid payment signature' }, cfg.allowedOrigin);
          return;
        }

        sendJson(
          res,
          200,
          {
            success: true,
            verified: true,
            orderId: body.razorpay_order_id,
            paymentId: body.razorpay_payment_id,
          },
          cfg.allowedOrigin
        );
      } catch (err) {
        sendJson(res, 400, { success: false, error: err.message }, cfg.allowedOrigin);
      }
      return;
    }

    if (req.method === 'POST' && urlPath === '/api/webhook') {
      try {
        const raw = await readBody(req);
        const sig = req.headers['x-razorpay-signature'];
        const valid = verifyWebhookSignature({
          rawBody: raw,
          signature: sig,
          webhookSecret: cfg.webhookSecret,
        });

        if (!valid) {
          sendJson(res, 400, { success: false, error: 'Invalid webhook signature' }, cfg.allowedOrigin);
          return;
        }

        const event = JSON.parse(raw);
        // Handle payment.captured / order.paid here (e.g., save to DB or Google Sheet)
        console.log('[Webhook Event]', event.event, event.payload?.payment?.entity?.id || '');
        sendJson(res, 200, { success: true }, cfg.allowedOrigin);
      } catch (err) {
        sendJson(res, 400, { success: false, error: err.message }, cfg.allowedOrigin);
      }
      return;
    }

    if (req.method === 'GET' && (urlPath === '/bloom-store.html' || urlPath === '/store.html')) {
      res.writeHead(302, { Location: '/' });
      res.end();
      return;
    }

    if (req.method === 'GET') {
      serveStaticFile(urlPath, res);
      return;
    }

    sendJson(res, 404, { error: 'Route not found' }, cfg.allowedOrigin);
  });
}

if (require.main === module) {
  const cfg = getConfig();
  const server = createServer();
  server.listen(cfg.port, '0.0.0.0', () => {
    console.log(`Bloom & Co. server running on http://0.0.0.0:${cfg.port} [mode: ${cfg.mode}]`);
  });
  process.on('SIGTERM', () => {
    server.close(() => process.exit(0));
  });
}

module.exports = { createServer };
