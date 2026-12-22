# Universal Payment Kit (Website + App)

Zero-dependency Node.js payment backend + embeddable checkout widget (Razorpay) jo aap **kisi bhi Website ya Mobile App** par use kar sakte hain.

## 1. Personal Naam / ID Kaise Chhupayein (Customer se)?
1. Free **Udyam (MSME) Registration** karein apne **Brand Name** se.
2. **Razorpay** (ya Cashfree) par account banayein aur apna **Brand / Trade Name** set karein.
3. `.env` mein `BRAND_NAME` aur Razorpay keys daalein.
4. Customer ko checkout screen aur UPI app par **sirf aapka Brand Name** dikhega, aapka personal naam ya personal UPI ID nahi.

## 2. Jaldi Start Kaise Karein?
```bash
cp .env.example .env
npm start
```
Browser mein kholein: `http://localhost:4000` (Bina Razorpay keys ke bhi yeh **Demo Mode** mein turant chalega).

## 3. Apni Website par Kaise Lagayein (2 Lines)?
```html
<script src="http://localhost:4000/pay-widget.js"></script>
<script>
  UniversalPay.checkout({
    apiBaseUrl: 'http://localhost:4000',
    amount: 499,
    itemName: 'Pro Plan',
    onSuccess: (data) => alert('Paid! ID: ' + data.paymentId),
    onError: (err) => alert(err.message),
  });
</script>
```

## 4. Mobile App (Flutter / React Native / Android) mein Kaise Use Karein?
- **Step 1:** `POST /api/create-order` par `{ "amount": 499 }` bhejein -> aapko `order.id` aur `keyId` milega.
- **Step 2:** App mein Razorpay SDK (ya WebView) open karein `order.id` ke sath.
- **Step 3:** Payment hone ke baad `POST /api/verify-payment` par `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` bhej kar verify karein.
