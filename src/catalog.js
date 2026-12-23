const ROSE_COLORS = [
  { id: 'red', name: 'Classic Red', hex: '#b83b4a', priceDelta: 0 },
  { id: 'pink', name: 'Blush Pink', hex: '#e2a3b0', priceDelta: 40 },
  { id: 'white', name: 'Ivory White', hex: '#f4f0e8', priceDelta: 40 },
  { id: 'yellow', name: 'Warm Yellow', hex: '#e9c46a', priceDelta: 30 },
  { id: 'peach', name: 'Champagne Peach', hex: '#e6b199', priceDelta: 60 },
];

const SUNFLOWER_SIZES = [
  { id: 'petite', name: 'Petite', stems: 5, price: 399, desc: 'Sweet desk-sized bunch (5 stems)' },
  { id: 'classic', name: 'Classic', stems: 10, price: 699, desc: 'Signature full bouquet (10 stems)' },
  { id: 'grand', name: 'Grand', stems: 18, price: 1149, desc: 'Show-stopping gift bouquet (18 stems)' },
];

const BOUQUET_DESIGNS = [
  { id: 'hand-tied', name: 'Hand-Tied Rustic', priceDelta: 0, icon: '🌾', desc: 'Organic, airy botanical wrap' },
  { id: 'round', name: 'Classic Round', priceDelta: 99, icon: '💐', desc: 'Symmetrical domed bouquet' },
  { id: 'cascading', name: 'Cascading Luxury', priceDelta: 249, icon: '🌿', desc: 'Flowing editorial silhouette' },
  { id: 'hatbox', name: 'Keepsake Hatbox', priceDelta: 349, icon: '🎁', desc: 'Arranged in a linen gift box' },
];

const EXTRA_FLOWERS = [
  { id: 'babys-breath', name: "Baby's Breath", price: 99, emoji: '🤍', desc: 'Cloudy delicate white filler' },
  { id: 'eucalyptus', name: 'Eucalyptus Leaves', price: 79, emoji: '🌿', desc: 'Fresh silver-green foliage' },
  { id: 'fern', name: 'Fern Greenery', price: 59, emoji: '🍃', desc: 'Soft woodland volume' },
  { id: 'lavender', name: 'Lavender Sprigs', price: 119, emoji: '💜', desc: 'Calming aromatic stems' },
  { id: 'chamomile', name: 'Chamomile Daisies', price: 89, emoji: '🌼', desc: 'Sunny meadow accent' },
];

const WRAPPING_PAPERS = [
  { id: 'kraft-linen', name: 'Natural Kraft Linen', hex: '#d8c3a5', border: '#c4ab88', priceDelta: 0 },
  { id: 'sage-mist', name: 'Sage Mist', hex: '#c5d1c4', border: '#a3b5a2', priceDelta: 39 },
  { id: 'blush-tissue', name: 'Blush Tissue', hex: '#efd6dc', border: '#dfb8c2', priceDelta: 39 },
  { id: 'cream-silk', name: 'Ivory Silk Paper', hex: '#f7f3eb', border: '#e3dac9', priceDelta: 59 },
  { id: 'espresso', name: 'Matte Olive Wrap', hex: '#5c715e', border: '#455747', priceDelta: 69 },
];

const RIBBON_OPTIONS = [
  { id: 'satin-cream', name: 'Cream Satin Ribbon', hex: '#efe8db', priceDelta: 0 },
  { id: 'satin-sage', name: 'Sage Silk Ribbon', hex: '#5c715e', priceDelta: 29 },
  { id: 'satin-clay', name: 'Dusty Clay Ribbon', hex: '#b97c6b', priceDelta: 29 },
  { id: 'wax-tag', name: 'Ribbon + Gift Tag', hex: '#d6c1a9', priceDelta: 49 },
];

const CUSTOM_STEMS = [
  { id: 'stem-rose', name: 'Rose Stem', price: 65, emoji: '🌹', supportsColor: true },
  { id: 'stem-sunflower', name: 'Sunflower Stem', price: 80, emoji: '🌻', supportsColor: false },
  { id: 'stem-tulip', name: 'Tulip Stem', price: 75, emoji: '🌷', supportsColor: false },
  { id: 'stem-lily', name: 'White Lily Stem', price: 110, emoji: '💐', supportsColor: false },
  { id: 'stem-peony', name: 'Peony Stem', price: 140, emoji: '🌸', supportsColor: false },
  { id: 'stem-daisy', name: 'Daisy Stem', price: 45, emoji: '🌼', supportsColor: false },
  { id: 'stem-carnation', name: 'Carnation Stem', price: 50, emoji: '🌺', supportsColor: false },
];

const FLOWER_COLLECTIONS = [
  {
    slug: 'roses',
    productId: 'roses',
    name: 'Roses',
    title: 'Garden Roses Collection',
    subtitle: 'Velvety long-stem roses available in 5 curated colours, hand-tied with soft natural wrapping.',
    price: 649,
    category: 'bouquet',
    catLabel: 'Rose Collection',
    badge: '5 Colours',
    rating: '4.9',
    reviews: 184,
    emoji: '🌹',
    img: 'https://i.pinimg.com/736x/e1/04/0f/e1040fb4b01aad287273ee8eac7ae8f3.jpg',
    hasColorOptions: true,
    hasSizeOptions: false,
    careTip: 'Trim stems diagonally and refresh cool water every 2 days to enjoy blooms for up to 7 days.',
  },
  {
    slug: 'sunflowers',
    productId: 'sunflowers',
    name: 'Sunflowers',
    title: 'Sunflower Collection',
    subtitle: 'Bright golden sunflowers offered in Petite, Classic, and Grand bouquet sizes.',
    price: 699,
    category: 'bouquet',
    catLabel: 'Sunflower Collection',
    badge: '3 Sizes',
    rating: '4.9',
    reviews: 132,
    emoji: '🌻',
    img: 'https://i.pinimg.com/736x/f8/00/2a/f8002af4836a777f7750caf6ddcc7aaf.jpg',
    hasColorOptions: false,
    hasSizeOptions: true,
    careTip: 'Place in bright indirect sunlight and use a tall sturdy vase with clean lukewarm water.',
  },
  {
    slug: 'peonies',
    productId: 'peonies',
    name: 'Peonies',
    title: 'Blush Peony Collection',
    subtitle: 'Lush layered peonies arranged for calm elegance, birthdays, and anniversaries.',
    price: 899,
    category: 'bouquet',
    catLabel: 'Signature Bouquet',
    badge: 'Best Seller',
    rating: '4.9',
    reviews: 98,
    emoji: '🌸',
    img: 'https://i.pinimg.com/originals/15/ce/ae/15ceae678261c7fdcdd4670e8b7b92f0.jpg',
    hasColorOptions: false,
    hasSizeOptions: false,
    careTip: 'Peonies arrive slightly budded and open slowly over 24–48 hours in cool indoor light.',
  },
  {
    slug: 'tulips',
    productId: 'tulips',
    name: 'Tulips',
    title: 'Dutch Tulip Collection',
    subtitle: 'Silky pastel tulips tied neatly with minimalist linen paper and delicate greenery.',
    price: 699,
    category: 'bouquet',
    catLabel: 'Fresh Bouquet',
    badge: '',
    rating: '4.8',
    reviews: 124,
    emoji: '🌷',
    img: 'https://images.stockcake.com/public/d/6/4/d6446c3d-5591-4fad-853f-86275f69d6e8_large/pink-tulips-bouquet-stockcake.jpg',
    hasColorOptions: false,
    hasSizeOptions: false,
    careTip: 'Tulips continue to grow in water — keep them in a deep vase away from direct heat.',
  },
  {
    slug: 'lilies',
    productId: 'lilies',
    name: 'Lilies',
    title: 'White Lily Collection',
    subtitle: 'Fragrant ivory lilies paired with fresh eucalyptus foliage for serene gifting.',
    price: 1099,
    category: 'luxury',
    catLabel: 'Luxury Collection',
    badge: 'Luxury',
    rating: '5.0',
    reviews: 64,
    emoji: '💐',
    img: 'https://tse1.mm.bing.net/th/id/OIP.4jbQpl67a83G1lST2Xx2vQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3',
    hasColorOptions: false,
    hasSizeOptions: false,
    careTip: 'Remove lower leaves below the waterline and keep buds cool for long-lasting perfume.',
  },
  {
    slug: 'carnations',
    productId: 'carnations',
    name: 'Carnations',
    title: 'Velvet Carnation Collection',
    subtitle: 'Ruffled long-lasting carnations styled in soft natural tones and boutique wraps.',
    price: 999,
    category: 'luxury',
    catLabel: 'Luxury Collection',
    badge: '',
    rating: '4.8',
    reviews: 89,
    emoji: '🌺',
    img: 'https://tse2.mm.bing.net/th/id/OIP.8WZmFxkYe0sPROc4T7uPdwHaHa?r=0&w=800&h=800&rs=1&pid=ImgDetMain&o=7&rm=3',
    hasColorOptions: false,
    hasSizeOptions: false,
    careTip: 'Carnations stay fresh up to 10–14 days with a simple snip every third morning.',
  },
  {
    slug: 'daisies',
    productId: 'daisies',
    name: 'Daisies',
    title: 'Meadow Daisy Collection',
    subtitle: 'Lighthearted crisp daisies bringing warm sunshine to everyday spaces.',
    price: 499,
    category: 'bouquet',
    catLabel: 'Fresh Bouquet',
    badge: '',
    rating: '4.9',
    reviews: 76,
    emoji: '🌼',
    img: 'https://i.pinimg.com/736x/f8/00/2a/f8002af4836a777f7750caf6ddcc7aaf.jpg',
    hasColorOptions: false,
    hasSizeOptions: false,
    careTip: 'Change water every 2 days and keep stems crisp in a shaded corner.',
  },
  {
    slug: 'proteas',
    productId: 'proteas',
    name: 'Proteas',
    title: 'Royal Protea Collection',
    subtitle: 'Sculptural heirloom proteas designed as striking, long-lasting centrepieces.',
    price: 1299,
    category: 'luxury',
    catLabel: 'Luxury Collection',
    badge: 'Limited',
    rating: '4.9',
    reviews: 52,
    emoji: '🪻',
    img: 'https://i.pinimg.com/736x/e1/04/0f/e1040fb4b01aad287273ee8eac7ae8f3.jpg',
    hasColorOptions: false,
    hasSizeOptions: false,
    careTip: 'Proteas dry gracefully — hang upside down after a week to preserve as dried decor.',
  },
];

const ADDONS = [
  {
    id: 'chocolates',
    name: 'Artisan Truffle Box',
    price: 299,
    category: 'addon',
    catLabel: 'Gift Add-on',
    badge: 'Add-on',
    rating: '4.9',
    reviews: 142,
    emoji: '🍫',
    img: '/images/truffles.jpg',
  },
  {
    id: 'note',
    name: 'Handwritten Wax-Seal Card',
    price: 149,
    category: 'addon',
    catLabel: 'Gift Add-on',
    badge: 'Popular',
    rating: '5.0',
    reviews: 210,
    emoji: '💌',
    img: '/images/wax-card.jpg',
  },
  {
    id: 'ribbon',
    name: 'Custom Gift Ribbon Tag',
    price: 1,
    category: 'addon',
    catLabel: 'Gift Add-on',
    badge: '₹1 Add-on',
    rating: '4.9',
    reviews: 512,
    emoji: '🎀',
    img: '/images/ribbon-tag.jpg',
  },
];

const CATALOG = [
  ...FLOWER_COLLECTIONS.map((f) => ({
    id: f.productId,
    slug: f.slug,
    name: f.title,
    shortName: f.name,
    price: f.price,
    category: f.category,
    catLabel: f.catLabel,
    badge: f.badge,
    rating: f.rating,
    reviews: f.reviews,
    emoji: f.emoji,
    img: f.img,
    hasColorOptions: f.hasColorOptions,
    hasSizeOptions: f.hasSizeOptions,
  })),
  ...ADDONS,
];

const CATALOG_MAP = new Map(CATALOG.map((p) => [p.id, p]));
const COLOR_MAP = new Map(ROSE_COLORS.map((c) => [c.id, c]));
const SIZE_MAP = new Map(SUNFLOWER_SIZES.map((s) => [s.id, s]));
const DESIGN_MAP = new Map(BOUQUET_DESIGNS.map((d) => [d.id, d]));
const EXTRA_MAP = new Map(EXTRA_FLOWERS.map((e) => [e.id, e]));
const WRAP_MAP = new Map(WRAPPING_PAPERS.map((w) => [w.id, w]));
const RIBBON_MAP = new Map(RIBBON_OPTIONS.map((r) => [r.id, r]));
const STEM_MAP = new Map(CUSTOM_STEMS.map((s) => [s.id, s]));

const CUSTOM_BASE_FEE = 99; // Hand-arranging & boutique care fee

function getExtrasList(extraIds) {
  if (!Array.isArray(extraIds) || extraIds.length === 0) return { cost: 0, labels: [] };
  const unique = [...new Set(extraIds.map((x) => String(x || '').trim()).filter(Boolean))];
  let cost = 0;
  const labels = [];
  for (const eid of unique) {
    const extra = EXTRA_MAP.get(eid);
    if (!extra) throw new Error(`Unknown extra option: ${eid}`);
    cost += extra.price;
    labels.push(extra.name);
  }
  return { cost, labels };
}

/**
 * Compute authoritative order total and summary on the server.
 * Supports:
 * 1) Standard products (with optional color/size/design/wrap/extras)
 * 2) Custom bouquets (`id: "custom-bouquet"`, `custom: { stems, roseColor, design, wrap, ribbon, extras }`)
 */
function calculateCartTotal(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Cart is empty');
  }

  let total = 0;
  const lineItems = [];

  for (const entry of items) {
    const id = entry && typeof entry.id === 'string' ? entry.id.trim() : '';
    const qty = Number(entry && entry.qty);

    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new Error(`Invalid quantity for ${id || 'item'}`);
    }

    if (id === 'custom-bouquet') {
      const c = entry.custom || {};
      const stems = Array.isArray(c.stems) ? c.stems : [];
      if (stems.length === 0) {
        throw new Error('Custom bouquet must include at least 1 stem');
      }

      let unitPrice = CUSTOM_BASE_FEE;
      let totalStems = 0;
      const stemLabels = [];

      for (const s of stems) {
        const sid = s && typeof s.id === 'string' ? s.id.trim() : '';
        const sqty = Number(s && s.qty);
        const stem = STEM_MAP.get(sid);
        if (!stem) throw new Error(`Unknown flower stem: ${sid}`);
        if (!Number.isInteger(sqty) || sqty < 1 || sqty > 50) {
          throw new Error(`Invalid stem quantity for ${stem.name}`);
        }
        totalStems += sqty;
        let perStem = stem.price;
        let stemLabel = `${stem.name.replace(' Stem', '')} x${sqty}`;
        if (stem.supportsColor && c.roseColor) {
          const color = COLOR_MAP.get(String(c.roseColor));
          if (!color) throw new Error(`Unknown rose colour: ${c.roseColor}`);
          perStem += Math.round(color.priceDelta / 5);
          stemLabel = `${color.name} Rose x${sqty}`;
        }
        unitPrice += perStem * sqty;
        stemLabels.push(stemLabel);
      }

      if (totalStems > 100) {
        throw new Error('Maximum 100 stems per custom bouquet');
      }

      const design = DESIGN_MAP.get(String(c.design || 'hand-tied'));
      if (!design) throw new Error(`Unknown bouquet design: ${c.design}`);
      unitPrice += design.priceDelta;

      const wrap = WRAP_MAP.get(String(c.wrap || 'kraft-linen'));
      if (!wrap) throw new Error(`Unknown wrapping paper: ${c.wrap}`);
      unitPrice += wrap.priceDelta;

      const ribbon = RIBBON_MAP.get(String(c.ribbon || 'satin-cream'));
      if (!ribbon) throw new Error(`Unknown ribbon option: ${c.ribbon}`);
      unitPrice += ribbon.priceDelta;

      const extras = getExtrasList(c.extras);
      unitPrice += extras.cost;

      const parts = [stemLabels.join('+'), design.name, wrap.name];
      if (extras.labels.length) parts.push(extras.labels.join('+'));
      const fullLabel = `Custom Bouquet (${parts.join(', ')})`;

      total += unitPrice * qty;
      lineItems.push({ id, name: fullLabel, price: unitPrice, qty });
      continue;
    }

    const product = CATALOG_MAP.get(id);
    if (!product) {
      throw new Error(`Unknown product: ${id || 'missing'}`);
    }

    let unitPrice = product.price;
    const optionParts = [];
    const opts = entry.options && typeof entry.options === 'object' ? entry.options : null;

    if (opts) {
      if (product.hasSizeOptions && opts.size) {
        const size = SIZE_MAP.get(String(opts.size));
        if (!size) throw new Error(`Unknown bouquet size: ${opts.size}`);
        unitPrice = size.price;
        optionParts.push(`${size.name} (${size.stems} stems)`);
      }

      if (product.hasColorOptions && opts.color) {
        const color = COLOR_MAP.get(String(opts.color));
        if (!color) throw new Error(`Unknown rose colour: ${opts.color}`);
        unitPrice += color.priceDelta;
        optionParts.push(color.name);
      }

      if (opts.design) {
        const design = DESIGN_MAP.get(String(opts.design));
        if (!design) throw new Error(`Unknown bouquet design: ${opts.design}`);
        unitPrice += design.priceDelta;
        optionParts.push(design.name);
      }

      if (opts.wrap) {
        const wrap = WRAP_MAP.get(String(opts.wrap));
        if (!wrap) throw new Error(`Unknown wrapping paper: ${opts.wrap}`);
        unitPrice += wrap.priceDelta;
        optionParts.push(wrap.name);
      }

      if (Array.isArray(opts.extras) && opts.extras.length > 0) {
        const extras = getExtrasList(opts.extras);
        unitPrice += extras.cost;
        optionParts.push(...extras.labels);
      }
    }

    const displayName = optionParts.length
      ? `${product.name} [${optionParts.join(', ')}]`
      : product.name;

    total += unitPrice * qty;
    lineItems.push({ id: product.id, name: displayName, price: unitPrice, qty });
  }

  if (total < 1) {
    throw new Error('Order total must be at least ₹1');
  }

  const summary = lineItems.map((l) => `${l.name} x${l.qty}`).join(', ');
  return { total, lineItems, summary };
}

/**
 * Sanitize optional delivery fields before storing in Razorpay order notes.
 */
function sanitizeDeliveryNotes(delivery = {}) {
  const clean = (val, maxLen = 200) =>
    typeof val === 'string' ? val.trim().replace(/\s+/g, ' ').slice(0, maxLen) : '';

  const notes = {};
  const name = clean(delivery.name, 80);
  const phone = clean(delivery.phone, 20);
  const address = clean(delivery.address, 220);
  const slot = clean(delivery.slot, 60);
  const giftNote = clean(delivery.giftNote, 200);

  if (name) notes.customer_name = name;
  if (phone) notes.customer_phone = phone;
  if (address) notes.delivery_address = address;
  if (slot) notes.delivery_slot = slot;
  if (giftNote) notes.gift_note = giftNote;
  return notes;
}

function getFullCatalogPayload() {
  return {
    collections: FLOWER_COLLECTIONS,
    addons: ADDONS,
    products: CATALOG,
    options: {
      roseColors: ROSE_COLORS,
      sunflowerSizes: SUNFLOWER_SIZES,
      designs: BOUQUET_DESIGNS,
      extras: EXTRA_FLOWERS,
      wrappingPapers: WRAPPING_PAPERS,
      ribbons: RIBBON_OPTIONS,
      customStems: CUSTOM_STEMS,
      customBaseFee: CUSTOM_BASE_FEE,
    },
  };
}

module.exports = {
  CATALOG,
  FLOWER_COLLECTIONS,
  ADDONS,
  getFullCatalogPayload,
  calculateCartTotal,
  sanitizeDeliveryNotes,
};
