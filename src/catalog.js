const CATALOG = [
  {
    id: 'peonies',
    name: 'Blush Peony Bouquet',
    price: 899,
    category: 'bouquet',
    catLabel: 'Signature Bouquet',
    badge: 'Best Seller',
    rating: '4.9',
    reviews: 98,
    emoji: '🌸',
    img: 'https://i.pinimg.com/originals/15/ce/ae/15ceae678261c7fdcdd4670e8b7b92f0.jpg',
  },
  {
    id: 'tulips',
    name: 'Pink Tulip Delight',
    price: 699,
    category: 'bouquet',
    catLabel: 'Fresh Bouquet',
    badge: '',
    rating: '4.8',
    reviews: 124,
    emoji: '🌷',
    img: 'https://images.stockcake.com/public/d/6/4/d6446c3d-5591-4fad-853f-86275f69d6e8_large/pink-tulips-bouquet-stockcake.jpg',
  },
  {
    id: 'daisies',
    name: 'Sunshine Daisy Bunch',
    price: 499,
    category: 'bouquet',
    catLabel: 'Fresh Bouquet',
    badge: '',
    rating: '4.9',
    reviews: 76,
    emoji: '🌼',
    img: 'https://i.pinimg.com/736x/f8/00/2a/f8002af4836a777f7750caf6ddcc7aaf.jpg',
  },
  {
    id: 'lilies',
    name: 'White Lily Elegance',
    price: 1099,
    category: 'luxury',
    catLabel: 'Luxury Collection',
    badge: 'Luxury',
    rating: '5.0',
    reviews: 64,
    emoji: '💐',
    img: 'https://tse1.mm.bing.net/th/id/OIP.4jbQpl67a83G1lST2Xx2vQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3',
  },
  {
    id: 'carnations',
    name: 'Velvet Carnation Box',
    price: 999,
    category: 'luxury',
    catLabel: 'Luxury Collection',
    badge: '',
    rating: '4.8',
    reviews: 89,
    emoji: '🌺',
    img: 'https://tse2.mm.bing.net/th/id/OIP.8WZmFxkYe0sPROc4T7uPdwHaHa?r=0&w=800&h=800&rs=1&pid=ImgDetMain&o=7&rm=3',
  },
  {
    id: 'proteas',
    name: 'Royal Protea Arrangement',
    price: 1299,
    category: 'luxury',
    catLabel: 'Luxury Collection',
    badge: 'Limited',
    rating: '4.9',
    reviews: 52,
    emoji: '🌹',
    img: 'https://i.pinimg.com/736x/e1/04/0f/e1040fb4b01aad287273ee8eac7ae8f3.jpg',
  },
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

const CATALOG_MAP = new Map(CATALOG.map((p) => [p.id, p]));

/**
 * Compute authoritative order total and summary on the server from cart item IDs.
 * Never trusts prices sent by the client.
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
    const product = CATALOG_MAP.get(id);

    if (!product) {
      throw new Error(`Unknown product: ${id || 'missing'}`);
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new Error(`Invalid quantity for ${product.name}`);
    }

    total += product.price * qty;
    lineItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty,
    });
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

module.exports = {
  CATALOG,
  calculateCartTotal,
  sanitizeDeliveryNotes,
};
