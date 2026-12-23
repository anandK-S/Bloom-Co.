(function (global) {
  'use strict';

  const CART_KEY = 'bloom_cart_v2';
  let catalogData = null;
  let cartItems = [];

  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(saved)) cartItems = saved;
  } catch {
    cartItems = [];
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 3600);
  }

  async function loadCatalog() {
    if (catalogData) return catalogData;
    const res = await fetch('/api/catalog');
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error('Could not load catalog');
    }
    catalogData = data;
    return catalogData;
  }

  function renderHeader(activePage) {
    const mount = document.getElementById('siteHeader');
    if (!mount || !catalogData) return;

    const flowerLinks = catalogData.collections
      .map(
        (f) => `<a class="dropdown-item" href="/collection.html?flower=${f.slug}"><span>${f.emoji}</span>${escapeHtml(f.name)}</a>`
      )
      .join('');

    const mobileFlowerLinks = catalogData.collections
      .map(
        (f) => `<a href="/collection.html?flower=${f.slug}"><span>${f.emoji}</span>${escapeHtml(f.name)}</a>`
      )
      .join('');

    mount.innerHTML = `
      <header class="site-header">
        <a class="logo" href="/">Bloom <span>&amp; Co.</span></a>

        <nav class="main-nav" aria-label="Main navigation">
          <a class="nav-link ${activePage === 'home' ? 'active' : ''}" href="/">Home</a>
          <div class="nav-dropdown">
            <button type="button" class="nav-link ${activePage === 'collection' ? 'active' : ''}" onclick="this.parentElement.classList.toggle('open')">
              Flowers ▾
            </button>
            <div class="dropdown-menu">${flowerLinks}</div>
          </div>
          <a class="nav-link ${activePage === 'builder' ? 'active' : ''}" href="/builder.html">Create Bouquet</a>
          <a class="nav-link" href="/#addons">Gift Add-ons</a>
          <a class="nav-link ${activePage === 'policies' ? 'active' : ''}" href="/policies.html">Policies</a>
        </nav>

        <div class="header-actions">
          <button id="cartTrigger" class="cart-pill" onclick="BloomApp.toggleCart(true)">
            <span>Cart</span>
            <span id="cart-count" class="cart-badge">0</span>
          </button>
          <button class="mobile-menu-btn" aria-label="Menu" onclick="BloomApp.toggleMobileMenu()">☰</button>
        </div>
      </header>

      <div id="mobileNavDrawer" class="mobile-nav-drawer">
        <div class="mobile-nav-links">
          <a href="/">Home</a>
          <a href="/builder.html">Create My Own Bouquet ✨</a>
          <a href="/#addons">Gift Add-ons</a>
          <a href="/policies.html">Policies &amp; Support</a>
        </div>
        <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#6c7069;margin-bottom:8px;">Flower Collections</div>
        <div class="mobile-flowers-grid">${mobileFlowerLinks}</div>
      </div>
    `;

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      document.querySelectorAll('.nav-dropdown.open').forEach((dd) => {
        if (!dd.contains(e.target)) dd.classList.remove('open');
      });
    });
  }

  function renderFooter() {
    const mount = document.getElementById('siteFooter');
    if (!mount || !catalogData) return;

    const links = catalogData.collections.slice(0, 6)
      .map((f) => `<a href="/collection.html?flower=${f.slug}">${f.emoji} ${escapeHtml(f.name)}</a>`)
      .join('');

    mount.innerHTML = `
      <footer class="site-footer reveal">
        <div class="footer-grid">
          <div>
            <div class="foot-logo">Bloom <span>&amp; Co.</span></div>
            <p>Naturally arranged seasonal bouquets, custom flower creations, and thoughtful gift add-ons — delivered fresh with secure Razorpay checkout.</p>
          </div>
          <div>
            <h4>Flowers</h4>
            <div class="footer-links">${links}</div>
          </div>
          <div>
            <h4>Explore</h4>
            <div class="footer-links">
              <a href="/">Home</a>
              <a href="/builder.html">Create My Own Bouquet</a>
              <a href="/#addons">Gift Add-ons</a>
              <a href="/policies.html">Privacy &amp; Refund Policy</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          © 2026 Bloom &amp; Co. &bull; Handcrafted Botanical Boutique &bull; Secured by Razorpay
        </div>
      </footer>
    `;
  }

  function renderCartShell() {
    if (document.getElementById('cartDrawer')) return;

    const shell = document.createElement('div');
    shell.innerHTML = `
      <div id="miniCartBar" class="mini-cart-bar">
        <div><strong id="miniCartText">0 items</strong> &bull; <span id="miniCartTotal">₹0</span></div>
        <button class="mini-cart-cta" onclick="BloomApp.toggleCart(true)">View Cart →</button>
      </div>

      <div id="backdrop" class="drawer-backdrop" onclick="BloomApp.toggleCart(false)"></div>
      <aside id="cartDrawer" class="drawer" aria-label="Shopping Cart">
        <div class="drawer-head">
          <h3>Your Bouquet Cart</h3>
          <button class="drawer-close" onclick="BloomApp.toggleCart(false)" aria-label="Close cart">×</button>
        </div>

        <div class="drawer-scroll">
          <div id="cartItems"></div>

          <div id="upsellBox" class="upsell-box" style="display:none;">
            <div class="u-title">Add a thoughtful touch ✨</div>
            <div class="upsell-row">
              <span><strong>Handwritten Wax-Seal Card</strong> (₹149)</span>
              <button class="upsell-add" onclick="BloomApp.addProduct('note', null)">+ Add</button>
            </div>
          </div>

          <div class="prefill-box">
            <div class="form-title">Delivery Details</div>
            <div class="prefill-row">
              <input id="custName" type="text" placeholder="Full Name *" maxlength="80" />
              <input id="custPhone" type="tel" placeholder="10-digit Phone *" maxlength="15" />
            </div>
            <textarea id="custAddress" placeholder="Full Delivery Address &amp; Pincode *" maxlength="220"></textarea>
            <div class="prefill-row">
              <select id="custSlot">
                <option value="Today, Morning (9AM-1PM)">Morning (9AM–1PM)</option>
                <option value="Today, Afternoon (1PM-5PM)" selected>Afternoon (1PM–5PM)</option>
                <option value="Today, Evening (5PM-9PM)">Evening (5PM–9PM)</option>
              </select>
              <input id="custEmail" type="email" placeholder="Email (optional)" maxlength="100" />
            </div>
            <input id="custGiftNote" type="text" placeholder="Gift card message (optional)" maxlength="200" />
          </div>
        </div>

        <div class="drawer-foot">
          <div class="total-row">
            <span>Total Payable</span>
            <span id="cartTotal">₹0</span>
          </div>
          <button id="checkoutBtn" class="btn" style="width:100%;" onclick="BloomApp.checkoutCart()">Proceed to Secure Pay</button>
          <div class="secure-note">🔒 Encrypted Checkout via Razorpay</div>
        </div>
      </aside>
    `;
    document.body.appendChild(shell);
  }

  function makeCartKey(entry) {
    return JSON.stringify({
      id: entry.id,
      options: entry.options || null,
      custom: entry.custom || null,
    });
  }

  function addEntry(entry, sourceEl, imgOrEmoji) {
    const key = makeCartKey(entry);
    const existing = cartItems.find((i) => i.key === key);
    if (existing) {
      existing.qty += entry.qty || 1;
    } else {
      cartItems.push({ ...entry, key, qty: entry.qty || 1 });
    }
    saveCart();
    renderCart();

    if (sourceEl) {
      flyToCart(sourceEl, imgOrEmoji || entry.img || entry.emoji || '🌸');
    } else {
      showToast(`${entry.name} added to your cart!`);
    }
  }

  function addProduct(productId, sourceEl, options = null, customDisplay = null) {
    if (!catalogData) return;
    const product = catalogData.products.find((p) => p.id === productId);
    if (!product) return;

    const unitPrice = customDisplay ? customDisplay.unitPrice : product.price;
    const details = customDisplay ? customDisplay.details : '';

    addEntry(
      {
        id: product.id,
        name: product.name,
        price: unitPrice,
        details,
        img: product.img,
        emoji: product.emoji,
        options: options || undefined,
      },
      sourceEl,
      product.img
    );

    if (sourceEl && sourceEl.classList.contains('cart-btn')) {
      const oldText = sourceEl.dataset.origText || sourceEl.textContent;
      sourceEl.dataset.origText = oldText;
      sourceEl.classList.remove('added');
      void sourceEl.offsetWidth;
      sourceEl.classList.add('added');
      sourceEl.textContent = '✓ Added to Cart';
      setTimeout(() => {
        sourceEl.classList.remove('added');
        sourceEl.textContent = oldText;
      }, 950);
    }
  }

  function addCustomBouquet({ custom, name, unitPrice, details, emoji }, sourceEl) {
    addEntry(
      {
        id: 'custom-bouquet',
        name: name || 'Custom Flower Bouquet',
        price: unitPrice,
        details,
        img: '',
        emoji: emoji || '💐',
        custom,
      },
      sourceEl,
      emoji || '💐'
    );
    showToast('Custom bouquet added to your cart!');
  }

  function flyToCart(sourceEl, visual) {
    const cartBtn = document.getElementById('cartTrigger');
    if (!cartBtn) return;

    const srcRect = sourceEl.getBoundingClientRect();
    const dstRect = cartBtn.getBoundingClientRect();

    let flyer;
    if (visual && (visual.startsWith('http') || visual.startsWith('/'))) {
      flyer = document.createElement('img');
      flyer.src = visual;
    } else {
      flyer = document.createElement('div');
      flyer.textContent = visual || '🌸';
    }
    flyer.className = 'fly-thumb';
    flyer.style.left = `${srcRect.left + srcRect.width / 2 - 25}px`;
    flyer.style.top = `${srcRect.top + srcRect.height / 2 - 25}px`;
    document.body.appendChild(flyer);

    requestAnimationFrame(() => {
      const dx = dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
      const dy = dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);
      flyer.style.transform = `translate(${dx}px, ${dy}px) scale(0.32)`;
      flyer.style.opacity = '0.2';
    });

    setTimeout(() => {
      flyer.remove();
      cartBtn.classList.remove('bump');
      void cartBtn.offsetWidth;
      cartBtn.classList.add('bump');
    }, 660);
  }

  function changeQty(index, delta) {
    const item = cartItems[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cartItems.splice(index, 1);
    saveCart();
    renderCart();
  }

  function renderCart() {
    const container = document.getElementById('cartItems');
    if (!container) return;

    let totalCount = 0;
    let totalAmount = 0;

    if (cartItems.length === 0) {
      container.innerHTML = '<p style="color:#6c7069;font-size:14px;padding:28px 0;text-align:center;">Your cart is empty.<br/>Explore flowers or build your own bouquet! 🌸</p>';
    } else {
      container.innerHTML = cartItems.map((item, idx) => {
        totalCount += item.qty;
        totalAmount += item.price * item.qty;
        const thumb = item.img
          ? `<img class="cart-thumb" src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" />`
          : `<div class="cart-thumb">${escapeHtml(item.emoji || '💐')}</div>`;
        const optHtml = item.details
          ? `<div class="cart-opts">${escapeHtml(item.details)}</div>`
          : '';
        return `
          <div class="cart-row">
            ${thumb}
            <div class="cart-row-info">
              <strong>${escapeHtml(item.name)}</strong>
              ${optHtml}
              <small style="color:#6c7069;">₹${item.price} &times; ${item.qty} = ₹${item.price * item.qty}</small>
            </div>
            <div class="qty-controls">
              <button onclick="BloomApp.changeQty(${idx}, -1)">−</button>
              <span>${item.qty}</span>
              <button onclick="BloomApp.changeQty(${idx}, 1)">+</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const hasNote = cartItems.some((i) => i.id === 'note');
    const upsellBox = document.getElementById('upsellBox');
    if (upsellBox) upsellBox.style.display = totalCount > 0 && !hasNote ? 'block' : 'none';

    const countEl = document.getElementById('cart-count');
    if (countEl) countEl.textContent = totalCount;

    const totalEl = document.getElementById('cartTotal');
    if (totalEl) totalEl.textContent = `₹${totalAmount}`;

    const miniText = document.getElementById('miniCartText');
    const miniTotal = document.getElementById('miniCartTotal');
    const miniBar = document.getElementById('miniCartBar');
    if (miniText) miniText.textContent = `${totalCount} item${totalCount === 1 ? '' : 's'}`;
    if (miniTotal) miniTotal.textContent = `₹${totalAmount}`;
    if (miniBar) miniBar.classList.toggle('show', totalCount > 0);
  }

  function toggleCart(open) {
    const bd = document.getElementById('backdrop');
    const dr = document.getElementById('cartDrawer');
    if (bd) bd.classList.toggle('open', open);
    if (dr) dr.classList.toggle('open', open);
  }

  function toggleMobileMenu() {
    const el = document.getElementById('mobileNavDrawer');
    if (el) el.classList.toggle('open');
  }

  function checkoutCart() {
    if (cartItems.length === 0) {
      showToast('Please add at least one item to your cart.');
      return;
    }

    const nameEl = document.getElementById('custName');
    const phoneEl = document.getElementById('custPhone');
    const addrEl = document.getElementById('custAddress');
    const slotEl = document.getElementById('custSlot');
    const emailEl = document.getElementById('custEmail');
    const noteEl = document.getElementById('custGiftNote');

    [nameEl, phoneEl, addrEl].forEach((el) => el.classList.remove('field-error'));

    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();
    const address = addrEl.value.trim();
    const digitsOnly = phone.replace(/\D/g, '');

    if (name.length < 2) {
      nameEl.classList.add('field-error');
      nameEl.focus();
      showToast('Please enter recipient full name.');
      return;
    }
    if (digitsOnly.length < 10) {
      phoneEl.classList.add('field-error');
      phoneEl.focus();
      showToast('Please enter a valid 10-digit phone number.');
      return;
    }
    if (address.length < 8) {
      addrEl.classList.add('field-error');
      addrEl.focus();
      showToast('Please enter your delivery address & pincode.');
      return;
    }

    const btn = document.getElementById('checkoutBtn');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Opening Secure Checkout...';

    const itemsPayload = cartItems.map((i) => ({
      id: i.id,
      qty: i.qty,
      options: i.options || undefined,
      custom: i.custom || undefined,
    }));

    const delivery = {
      name,
      phone,
      address,
      slot: slotEl.value,
      giftNote: noteEl.value.trim(),
    };

    global.UniversalPay.checkout({
      items: itemsPayload,
      delivery,
      customerName: name,
      customerPhone: phone,
      customerEmail: emailEl.value.trim(),
      onSuccess: (data) => {
        cartItems = [];
        saveCart();
        const qs = new URLSearchParams({
          payment_id: data.paymentId,
          item: data.summary || '',
          amount: String(data.amountInRupees || ''),
          name,
          phone,
          address,
          slot: delivery.slot,
          gift: delivery.giftNote,
        });
        window.location.href = `/success.html?${qs.toString()}`;
      },
      onError: (err) => {
        btn.disabled = false;
        btn.textContent = origText;
        showToast('Payment error: ' + err.message);
      },
      onCancel: () => {
        btn.disabled = false;
        btn.textContent = origText;
        showToast('Checkout closed — your cart is saved.');
      },
    });
  }

  function observeReveals() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  function toggleWish(btn) {
    btn.classList.toggle('active');
    btn.innerHTML = btn.classList.contains('active') ? '♥' : '♡';
  }

  async function init(activePage) {
    await loadCatalog();
    renderHeader(activePage);
    renderFooter();
    renderCartShell();
    renderCart();
    observeReveals();
    return catalogData;
  }

  global.BloomApp = {
    init,
    loadCatalog,
    escapeHtml,
    showToast,
    addProduct,
    addCustomBouquet,
    changeQty,
    toggleCart,
    toggleMobileMenu,
    checkoutCart,
    toggleWish,
    observeReveals,
  };
})(window);
