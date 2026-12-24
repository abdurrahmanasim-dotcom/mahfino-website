/* ==========================================================================
   MAHFINO Kids Wear — Storefront Interactions
   ========================================================================== */

const EMERALD = {
  id: 'MHF-V001',
  name: 'Emerald Floral Hand-Embroidered Velvet 2-Piece Set',
  color: 'Deep Emerald Green',
  originalPrice: 5000,
  salePrice: 2500,
  shippingFee: 250,
  freeShippingThreshold: 4000,
  images: [
    { src: 'images/emerald-studio-flatlay.webp', alt: 'Emerald Green Velvet 2-Piece Set — Studio Flat Lay' },
    { src: 'images/emerald-insta-editorial.webp', alt: 'Emerald Green Velvet 2-Piece Set — Editorial Flat Lay' },
    { src: 'images/emerald-boutique-hanger.webp', alt: 'Emerald Green Velvet 2-Piece Set — Boutique Hanger View' },
    { src: 'images/emerald-detail-closeup.webp', alt: 'Emerald Green Velvet Hand-Embroidered Floral Yoke Close-Up' },
  ],
};

const ROYAL_NOIR = {
  "id": "MHF-V002",
  "name": "Royal Noir Black & Gold Velvet 2-Piece Set",
  "color": "Black & Champagne Gold",
  "originalPrice": 7500,
  "salePrice": 3750,
  "shippingFee": 250,
  "freeShippingThreshold": 4000,
  "images": [
    {
      "src": "images/royal-noir-flatlay.webp",
      "alt": "Royal Noir black and gold velvet frock and trousers flat lay"
    },
    {
      "src": "images/royal-noir-model.webp",
      "alt": "Royal Noir face-free model styling"
    },
    {
      "src": "images/royal-noir-hanger.webp",
      "alt": "Royal Noir boutique hanger display"
    },
    {
      "src": "images/royal-noir-detail.webp",
      "alt": "Royal Noir gold lattice embroidery close-up"
    }
  ],
  "sizes": ["1–2 Y","3–4 Y","5–6 Y","7–8 Y","9–10 Y","Confirm on WhatsApp"]
};
EMERALD.sizes = ['1–2 Y','3–4 Y','5–6 Y','7–8 Y','9–10 Y'];
const PRODUCTS = { [EMERALD.id]: EMERALD, [ROYAL_NOIR.id]: ROYAL_NOIR };
const PRODUCT = PRODUCTS[document.body.dataset.product] || EMERALD;
const productFor = item => PRODUCTS[item.id] || EMERALD;
const state = {
  activeImage: 0,
  lightboxIndex: 0,
  selectedSize: '3–4 Y',
  qty: 1,
  cart: [],
};

const formatPKR = (amount) => `Rs. ${amount.toLocaleString('en-PK')}`;

/* DOM Elements */
const header = document.getElementById('site-header');
const menuToggle = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');

const mainImg = document.getElementById('gallery-main-img');
const thumbBtns = document.querySelectorAll('.thumb-btn');
const zoomHint = document.getElementById('gallery-zoom-hint');

const selectedSizeLabel = document.getElementById('selected-size-label');
const sizeBtns = document.querySelectorAll('.size-btn');
const qtyDec = document.getElementById('qty-dec');
const qtyInc = document.getElementById('qty-inc');
const qtyVal = document.getElementById('qty-val');
const addToBagBtn = document.getElementById('add-to-bag-btn');
const buyNowBtn = document.getElementById('buy-now-btn');

const bagToggle = document.getElementById('bag-toggle');
const bagCount = document.getElementById('bag-count');
const cartDrawer = document.getElementById('cart-drawer');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartClose = document.getElementById('cart-close');
const cartBody = document.getElementById('cart-body');
const cartFooter = document.getElementById('cart-footer');

const checkoutModal = document.getElementById('checkout-modal');
const checkoutClose = document.getElementById('checkout-close');
const checkoutFormWrap = document.getElementById('checkout-form-wrap');
const checkoutSummary = document.getElementById('checkout-summary');
const checkoutForm = document.getElementById('checkout-form');
const receiptBox = document.getElementById('receipt-box');
const receiptId = document.getElementById('receipt-id');
const receiptDoneBtn = document.getElementById('receipt-done-btn');

const sizeModal = document.getElementById('size-modal');
const sizeGuideTrigger = document.getElementById('size-guide-trigger');
const sizeModalClose = document.getElementById('size-modal-close');

const lightboxModal = document.getElementById('lightbox-modal');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');

const newsletterForm = document.getElementById('newsletter-form');
const toast = document.getElementById('toast');

let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* Sticky Header Shadow */
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 12);
});

/* Mobile Navigation */
menuToggle.addEventListener('click', () => {
  mobileNav.classList.toggle('open');
});
mobileNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => mobileNav.classList.remove('open'));
});

/* Gallery Switcher */
function setActiveImage(index) {
  state.activeImage = index;
  const img = PRODUCT.images[index];
  mainImg.style.opacity = '0.3';
  setTimeout(() => {
    mainImg.src = img.src;
    mainImg.alt = img.alt;
    mainImg.style.opacity = '1';
  }, 130);
  thumbBtns.forEach((btn, i) => btn.classList.toggle('active', i === index));
}

thumbBtns.forEach((btn) => {
  btn.addEventListener('click', () => setActiveImage(Number(btn.dataset.index)));
});

/* Lightbox */
function openLightbox(index) {
  state.lightboxIndex = (index + PRODUCT.images.length) % PRODUCT.images.length;
  lightboxImg.src = PRODUCT.images[state.lightboxIndex].src;
  lightboxImg.alt = PRODUCT.images[state.lightboxIndex].alt;
  lightboxModal.classList.add('open');
  document.body.classList.add('no-scroll');
}

function closeLightbox() {
  lightboxModal.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

mainImg.addEventListener('click', () => openLightbox(state.activeImage));
zoomHint.addEventListener('click', () => openLightbox(state.activeImage));
lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', () => openLightbox(state.lightboxIndex - 1));
lightboxNext.addEventListener('click', () => openLightbox(state.lightboxIndex + 1));
lightboxModal.addEventListener('click', (e) => {
  if (e.target === lightboxModal) closeLightbox();
});

document.querySelectorAll('.lookbook-card').forEach((card) => {
  card.addEventListener('click', () => openLightbox(Number(card.dataset.lightbox)));
});

/* Size & Quantity Controls */
function updateCTAPrice() {
  const total = PRODUCT.salePrice * state.qty;
  addToBagBtn.textContent = `Add to Bag — ${formatPKR(total)}`;
}

sizeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.selectedSize = btn.dataset.size;
    selectedSizeLabel.textContent = state.selectedSize;
    sizeBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

qtyDec.addEventListener('click', () => {
  if (state.qty > 1) {
    state.qty -= 1;
    qtyVal.textContent = state.qty;
    updateCTAPrice();
  }
});

qtyInc.addEventListener('click', () => {
  if (state.qty < 10) {
    state.qty += 1;
    qtyVal.textContent = state.qty;
    updateCTAPrice();
  }
});

/* Accordions */
document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const item = trigger.parentElement;
    const panel = item.querySelector('.accordion-panel');
    const isOpen = item.classList.contains('open');
    item.classList.toggle('open', !isOpen);
    trigger.setAttribute('aria-expanded', String(!isOpen));
    panel.style.maxHeight = !isOpen ? `${panel.scrollHeight}px` : '0px';
  });
});

// Open first accordion by default
const firstAccordion = document.querySelector('.accordion-item');
if (firstAccordion) {
  firstAccordion.classList.add('open');
  const firstPanel = firstAccordion.querySelector('.accordion-panel');
  firstPanel.style.maxHeight = `${firstPanel.scrollHeight}px`;
}

/* Cart Calculations & Persistence */
function saveCart() {
  try {
    localStorage.setItem('mahfino_cart', JSON.stringify(state.cart));
  } catch (_) {}
}

function loadCart() {
  try {
    const raw = localStorage.getItem('mahfino_cart') || localStorage.getItem('mahfino_cart_v3');
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      state.cart = parsed.map(item => item && ({id: item.id || EMERALD.id, size: item.size, qty:item.qty}))
        .filter(item => item && Object.hasOwn(PRODUCTS, item.id) && PRODUCTS[item.id].sizes.includes(item.size) && Number.isInteger(item.qty) && item.qty > 0 && item.qty <= 100);
    }
  } catch (_) {}
}

function getTotals() {
  const itemCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const originalSubtotal = state.cart.reduce((sum, item) => sum + productFor(item).originalPrice * item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + productFor(item).salePrice * item.qty, 0);
  const savings = originalSubtotal - subtotal;
  const shipping = subtotal === 0 || subtotal >= PRODUCT.freeShippingThreshold ? 0 : PRODUCT.shippingFee;
  const grandTotal = subtotal + shipping;
  return { itemCount, originalSubtotal, subtotal, savings, shipping, grandTotal };
}

function renderCart() {
  const { itemCount, subtotal, savings, shipping, grandTotal } = getTotals();
  bagCount.textContent = itemCount;

  if (state.cart.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <p>Your Mahfino bag is currently empty.</p>
        <a href="index.html#collection" class="btn btn-outline" id="empty-shop-btn">Explore Collection</a>
      </div>
    `;
    const shopLink = document.getElementById('empty-shop-btn');
    if (shopLink) shopLink.addEventListener('click', closeCart);
    cartFooter.innerHTML = '';
    return;
  }

  cartBody.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <img class="cart-item-img" src="${productFor(item).images[0].src}" alt="${productFor(item).name}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${productFor(item).name}</div>
          <div class="cart-item-meta">Age Size: ${item.size} &middot; ${productFor(item).color}</div>
          <div class="cart-item-bottom">
            <div class="cart-qty">
              <button type="button" data-action="dec" data-idx="${idx}" aria-label="Decrease quantity">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" data-action="inc" data-idx="${idx}" aria-label="Increase quantity">+</button>
            </div>
            <div>
              <span class="cart-item-price tabular">${formatPKR(productFor(item).salePrice * item.qty)}</span>
              <span class="cart-item-was tabular">${formatPKR(productFor(item).originalPrice * item.qty)}</span>
            </div>
          </div>
          <button type="button" class="cart-remove" data-action="remove" data-idx="${idx}">Remove</button>
        </div>
      </div>
    `
    )
    .join('');

  const remaining = Math.max(0, PRODUCT.freeShippingThreshold - subtotal);
  const shipMessage =
    remaining === 0
      ? 'You unlocked Free Nationwide Shipping!'
      : `Add ${formatPKR(remaining)} more for Free Nationwide Shipping.`;

  cartFooter.innerHTML = `
    <div class="free-ship-note">${shipMessage}</div>
    <div class="summary-row">
      <span>Subtotal</span>
      <span class="tabular">${formatPKR(subtotal)}</span>
    </div>
    <div class="summary-row summary-savings">
      <span>50% Sale Savings</span>
      <span class="tabular">&minus; ${formatPKR(savings)}</span>
    </div>
    <div class="summary-row">
      <span>Shipping (Pakistan)</span>
      <span class="tabular">${shipping === 0 ? 'FREE' : formatPKR(shipping)}</span>
    </div>
    <div class="summary-total">
      <span>Total (COD)</span>
      <span class="tabular">${formatPKR(grandTotal)}</span>
    </div>
    <button type="button" class="btn btn-primary btn-full" id="proceed-checkout-btn">
      Proceed to Checkout (COD)
    </button>
  `;

  cartBody.querySelectorAll('button[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const action = btn.dataset.action;
      if (action === 'dec') {
        if (!state.cart[idx]) return;
        if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1;
        else state.cart.splice(idx, 1);
      } else if (action === 'inc') {
        if (state.cart[idx] && state.cart[idx].qty < 100) state.cart[idx].qty += 1;
      } else if (action === 'remove') {
        state.cart.splice(idx, 1);
      }
      saveCart();
      renderCart();
    });
  });

  document.getElementById('proceed-checkout-btn').addEventListener('click', () => {
    closeCart();
    openCheckout();
  });
}

function addItemToCart(size, qty) {
  const existing = state.cart.find((item) => item.id === PRODUCT.id && item.size === size);
  if (existing) existing.qty = Math.min(100, existing.qty + qty);
  else state.cart.push({ id: PRODUCT.id, size, qty });
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('open');
  document.body.classList.add('no-scroll');
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

addToBagBtn.addEventListener('click', () => {
  addItemToCart(state.selectedSize, state.qty);
  showToast(`Added ${state.qty}x (${state.selectedSize}) to your bag`);
  openCart();
});

buyNowBtn.addEventListener('click', () => {
  addItemToCart(state.selectedSize, state.qty);
  openCheckout();
});

bagToggle.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

/* Checkout Modal */
function openCheckout() {
  const { itemCount, savings, shipping, grandTotal } = getTotals();
  checkoutFormWrap.style.display = 'block';
  receiptBox.style.display = 'none';
  checkoutSummary.innerHTML = `
    ${state.cart.map(item => `<div class="summary-row"><span>${productFor(item).name} &times; ${item.qty} (${item.size})</span><span class="tabular">${formatPKR(productFor(item).salePrice * item.qty)}</span></div>`).join('')}
    <div class="summary-row summary-savings">
      <span>You Save (50% OFF)</span>
      <span class="tabular">${formatPKR(savings)}</span>
    </div>
    <div class="summary-row">
      <span>Shipping</span>
      <span class="tabular">${shipping === 0 ? 'FREE' : formatPKR(shipping)}</span>
    </div>
    <div class="summary-total" style="padding-bottom:0; margin-bottom:0;">
      <span>Cash on Delivery Total</span>
      <span class="tabular">${formatPKR(grandTotal)}</span>
    </div>
  `;
  checkoutModal.classList.add('open');
  document.body.classList.add('no-scroll');
}

function closeCheckout() {
  checkoutModal.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

checkoutClose.addEventListener('click', closeCheckout);
checkoutModal.addEventListener('click', (e) => {
  if (e.target === checkoutModal) closeCheckout();
});

checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.cart.length) return;
  const config = window.MAHFINO_CONFIG || {};
  const number = String(config.whatsapp || '923000234874').replace(/\D/g, '');
  const { subtotal, shipping, grandTotal } = getTotals();
  const lines = [
    'Mahfino COD order request',
    ...state.cart.map(item => productFor(item).name + ' (' + item.id + ') | Size: ' + item.size + ' | Qty: ' + item.qty + ' | ' + formatPKR(productFor(item).salePrice * item.qty)),
    'Subtotal: ' + formatPKR(subtotal),
    'Delivery: ' + formatPKR(shipping),
    'Total COD: ' + formatPKR(grandTotal),
    'Name: ' + document.getElementById('cust-name').value.trim(),
    'Phone: ' + document.getElementById('cust-phone').value.trim(),
    'City: ' + document.getElementById('cust-city').value.trim(),
    'Address: ' + document.getElementById('cust-address').value.trim(),
    'Please confirm stock and delivery.'
  ];
  window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener,noreferrer');
  receiptId.textContent = 'WhatsApp order request';
  checkoutFormWrap.style.display = 'none';
  receiptBox.style.display = 'block';
});

receiptDoneBtn.addEventListener('click', closeCheckout);

/* Size Guide Modal */
function openSizeModal() {
  sizeModal.classList.add('open');
  document.body.classList.add('no-scroll');
}
function closeSizeModal() {
  sizeModal.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

sizeGuideTrigger.addEventListener('click', openSizeModal);
sizeModalClose.addEventListener('click', closeSizeModal);
sizeModal.addEventListener('click', (e) => {
  if (e.target === sizeModal) closeSizeModal();
});

/* Newsletter Form */
newsletterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = newsletterForm.querySelector('input[type=email]').value.trim();
  const number = String(window.MAHFINO_CONFIG?.whatsapp || '923000234874').replace(/\D/g, '');
  window.open('https://wa.me/' + number + '?text=' + encodeURIComponent('Hi Mahfino, please add me to your collection updates. Email: ' + email), '_blank', 'noopener,noreferrer');
  showToast('Send the WhatsApp message to request updates.');
});

/* Keyboard ESC support */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLightbox();
    closeCart();
    closeCheckout();
    closeSizeModal();
  }
  if (lightboxModal.classList.contains('open')) {
    if (e.key === 'ArrowLeft') openLightbox(state.lightboxIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(state.lightboxIndex + 1);
  }
});

/* Initialize */
const contact = document.getElementById('whatsapp-contact');
if (contact && window.MAHFINO_CONFIG?.whatsapp) contact.href = 'https://wa.me/' + String(window.MAHFINO_CONFIG.whatsapp).replace(/\D/g, '');
loadCart();
renderCart();
updateCTAPrice();
