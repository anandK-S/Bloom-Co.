(function (global) {
  'use strict';

  function loadRazorpaySdk() {
    if (global.Razorpay) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
      document.head.appendChild(script);
    });
  }

  function showDemoModal({ brandName, description, amountInRupees, order, onComplete, onCancel }) {
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;z-index:99999;font-family:system-ui,sans-serif;';

    overlay.innerHTML = `
      <div style="background:#fff;border-radius:14px;max-width:380px;width:92%;padding:24px;box-shadow:0 20px 45px rgba(0,0,0,0.25);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <div style="font-size:12px;color:#2563EB;font-weight:700;text-transform:uppercase;">Demo Mode Checkout</div>
            <div style="font-size:18px;font-weight:700;color:#0F172A;">${brandName}</div>
          </div>
          <div style="font-size:20px;font-weight:800;color:#0F172A;">₹${amountInRupees}</div>
        </div>
        <p style="font-size:13px;color:#475569;margin:0 0 14px;">${description}</p>
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:10px;font-size:12px;color:#334155;margin-bottom:16px;">
          <div><strong>Order ID:</strong> ${order.id}</div>
          <div><strong>Visible Identity:</strong> ${brandName} (No Personal Name)</div>
        </div>
        <div style="display:flex;gap:10px;">
          <button id="upk-demo-pay" style="flex:1;background:#16A34A;color:#fff;border:none;border-radius:8px;padding:11px;font-weight:600;cursor:pointer;">Simulate Success</button>
          <button id="upk-demo-cancel" style="background:#E2E8F0;color:#0F172A;border:none;border-radius:8px;padding:11px 14px;font-weight:600;cursor:pointer;">Cancel</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#upk-demo-pay').onclick = () => {
      document.body.removeChild(overlay);
      onComplete({
        razorpay_order_id: order.id,
        razorpay_payment_id: `pay_demo_${Date.now()}`,
        razorpay_signature: 'demo_signature_valid',
      });
    };

    overlay.querySelector('#upk-demo-cancel').onclick = () => {
      document.body.removeChild(overlay);
      if (onCancel) onCancel();
    };
  }

  const UniversalPay = {
    /**
     * Trigger payment from any Website or WebView App.
     */
    async checkout(options) {
      const {
        apiBaseUrl = '',
        amount,
        items = null,
        delivery = null,
        itemName = 'Digital Service',
        customerName = '',
        customerEmail = '',
        customerPhone = '',
        notes = {},
        onSuccess,
        onError,
        onCancel,
      } = options || {};

      try {
        const payload = Array.isArray(items) && items.length > 0
          ? { items, delivery: delivery || {} }
          : { amount, notes: { itemName, ...notes } };

        const orderRes = await fetch(`${apiBaseUrl}/api/create-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.success) {
          throw new Error(orderData.error || 'Could not create order');
        }

        const displayAmount = orderData.amountInRupees || amount;
        const displayDescription = orderData.summary || itemName || orderData.brandDescription;

        const verifyAndFinish = async (paymentPayload) => {
          const verifyRes = await fetch(`${apiBaseUrl}/api/verify-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentPayload),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            throw new Error(verifyData.error || 'Payment verification failed');
          }
          if (onSuccess) {
            onSuccess({
              ...verifyData,
              amountInRupees: displayAmount,
              summary: displayDescription,
            });
          }
        };

        if (orderData.mode === 'demo') {
          showDemoModal({
            brandName: orderData.brandName,
            description: displayDescription,
            amountInRupees: displayAmount,
            order: orderData.order,
            onComplete: (p) => verifyAndFinish(p).catch((e) => onError && onError(e)),
            onCancel,
          });
          return;
        }

        await loadRazorpaySdk();

        const rzp = new global.Razorpay({
          key: orderData.keyId,
          amount: orderData.order.amount,
          currency: orderData.order.currency,
          name: orderData.brandName,
          description: displayDescription,
          order_id: orderData.order.id,
          prefill: {
            name: customerName || (delivery && delivery.name) || '',
            email: customerEmail,
            contact: customerPhone || (delivery && delivery.phone) || '',
          },
          theme: {
            color: orderData.themeColor || '#5c715e',
          },
          handler: (response) => {
            verifyAndFinish(response).catch((e) => onError && onError(e));
          },
          modal: {
            ondismiss: () => {
              if (onCancel) onCancel();
            },
          },
        });

        rzp.open();
      } catch (err) {
        if (onError) onError(err);
      }
    },
  };

  global.UniversalPay = UniversalPay;
})(window);
