/* ─── SHARED UTILITIES ─────────────────────────────────────── */

// Default seed products
const DEFAULT_PRODUCTS = [
  {
    id: 'default-1',
    name: 'دفتر ملاحظات فاخر A5',
    category: 'دفاتر',
    description: 'دفتر ملاحظات فاخر مقاس A5 بغلاف مقوى وأوراق بيضاء ناعمة مناسب للمدرسة والمكتب',
    price: '25.00',
    stock: '50',
    image: ''
  },
  {
    id: 'default-2',
    name: 'أقلام حبر ملونة (12 لون)',
    category: 'أقلام',
    description: 'مجموعة أقلام حبر بألوان متنوعة وجودة عالية، مناسبة للرسم والكتابة',
    price: '45.00',
    stock: '30',
    image: ''
  },
  {
    id: 'default-3',
    name: 'حقيبة مدرسية كبيرة',
    category: 'حقائب',
    description: 'حقيبة مدرسية واسعة بجيوب متعددة ومريحة للظهر، مقاومة للماء',
    price: '180.00',
    stock: '15',
    image: ''
  },
  {
    id: 'default-4',
    name: 'محفظة وثائق جلدية',
    category: 'محافظ',
    description: 'محفظة وثائق بتصميم أنيق من الجلد الصناعي عالي الجودة مع جيوب منظمة',
    price: '95.00',
    stock: '20',
    image: ''
  },
  {
    id: 'default-5',
    name: 'آلة حاسبة علمية',
    category: 'آلات حاسبة',
    description: 'آلة حاسبة علمية متعددة الوظائف مناسبة للطلاب والمهندسين',
    price: '120.00',
    stock: '25',
    image: ''
  },
  {
    id: 'default-6',
    name: 'ألوان خشبية 36 قلم',
    category: 'ألوان',
    description: 'مجموعة ألوان خشبية بأحبار طبيعية وألوان زاهية ومتنوعة للرسم والتلوين',
    price: '65.00',
    stock: '40',
    image: ''
  },
  {
    id: 'default-7',
    name: 'كتاب اللغة الإنجليزية المتقدم',
    category: 'كتب',
    description: 'كتاب شامل لتعلم اللغة الإنجليزية المتقدمة مع تمارين وأمثلة تطبيقية',
    price: '55.00',
    stock: '18',
    image: ''
  },
  {
    id: 'default-8',
    name: 'طابعة ليزر للمنزل',
    category: 'طباعة',
    description: 'طابعة ليزر سريعة وعالية الجودة مناسبة للاستخدام المنزلي والمكتبي',
    price: '850.00',
    stock: '8',
    image: ''
  }
];

const CATEGORY_ICONS = {
  'كتب': '📚',
  'دفاتر': '📓',
  'أقلام': '✏️',
  'محافظ': '👜',
  'حقائب': '🎒',
  'آلات حاسبة': '🖩',
  'ألوان': '🎨',
  'طباعة': '🖨️',
  'أوراق': '📄',
  'أدوات مدرسية': '📐',
  'لوازم مكتبية': '🗂️',
  'أخرى': '📦'
};

function getProducts() {
  const stored = localStorage.getItem('maktaba_products');
  if (!stored) {
    const defaults = DEFAULT_PRODUCTS.map(p => ({...p}));
    localStorage.setItem('maktaba_products', JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(stored);
}

function saveProducts(products) {
  localStorage.setItem('maktaba_products', JSON.stringify(products));
}

function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || '📦';
}

function formatPrice(price) {
  return parseFloat(price).toFixed(2) + ' درهم';
}

function getStockStatus(stock) {
  const n = parseInt(stock);
  if (n <= 0) return { label: 'نفذ المخزون', cls: 'out-stock' };
  if (n <= 5) return { label: 'كمية محدودة', cls: 'low-stock' };
  return { label: 'متوفر', cls: 'in-stock' };
}

function buildProductCard(product, clickable = true) {
  const icon = getCategoryIcon(product.category);
  const stockStatus = getStockStatus(product.stock);
  const imageHtml = product.image
    ? `<img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\"product-placeholder\\"><span class=\\"product-placeholder-icon\\">${icon}</span><span class=\\"product-placeholder-text\\">${product.category}</span></div>'">`
    : `<div class="product-placeholder">
         <span class="product-placeholder-icon">${icon}</span>
         <span class="product-placeholder-text">${product.category}</span>
       </div>`;

  return `
    <div class="product-card reveal" data-id="${product.id}" ${clickable ? 'onclick="openProductModal(\'' + product.id + '\')"' : ''}>
      <div class="product-image-wrap">
        ${imageHtml}
        <span class="product-badge">${product.category}</span>
      </div>
      <div class="product-body">
        <div class="product-category">${product.category}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-desc">${product.desc || product.description || ''}</div>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <span class="stock-badge ${stockStatus.cls}">${stockStatus.label}</span>
        </div>
      </div>
    </div>`;
}

/* ─── MODAL ─────────────────────────────────────────────────── */
function openProductModal(id) {
  const products = getProducts();
  const product = products.find(p => p.id === id);
  if (!product) return;

  const icon = getCategoryIcon(product.category);
  const stockStatus = getStockStatus(product.stock);
  const overlay = document.getElementById('product-modal');
  if (!overlay) return;

  const imageHtml = product.image
    ? `<img class="modal-product-img" src="${product.image}" alt="${product.name}" onerror="this.outerHTML='<div class=\\"modal-product-img-placeholder\\">${icon}</div>'">`
    : `<div class="modal-product-img-placeholder">${icon}</div>`;

  overlay.querySelector('.modal-body').innerHTML = `
    ${imageHtml}
    <div class="modal-category">${product.category}</div>
    <div class="modal-name">${product.name}</div>
    <div class="modal-desc">${product.description || ''}</div>
    <div class="modal-price">${formatPrice(product.price)}</div>
    <div class="modal-stock">
      <span class="stock-badge ${stockStatus.cls}">${stockStatus.label}</span>
      ${parseInt(product.stock) > 0 ? ` — المتوفر: ${product.stock} قطعة` : ''}
    </div>
  `;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  const overlay = document.getElementById('product-modal');
  if (overlay) {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}

/* ─── TOAST ─────────────────────────────────────────────────── */
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || '📢'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* ─── REVEAL ON SCROLL ──────────────────────────────────────── */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ─── NAVBAR ────────────────────────────────────────────────── */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }
}

/* ─── FLOATING ICONS HERO ───────────────────────────────────── */
function initFloatingIcons() {
  const container = document.querySelector('.floating-icons');
  if (!container) return;
  const icons = ['📚', '✏️', '📐', '📓', '🖊️', '📏', '🎒', '🖨️', '📌', '📎', '🗂️', '📋'];
  icons.forEach((icon, i) => {
    const el = document.createElement('div');
    el.className = 'float-icon';
    el.textContent = icon;
    el.style.cssText = `
      top: ${Math.random() * 90}%;
      left: ${Math.random() * 90}%;
      animation-delay: ${Math.random() * 6}s;
      animation-duration: ${5 + Math.random() * 5}s;
      font-size: ${1.5 + Math.random() * 2}rem;
    `;
    container.appendChild(el);
  });
}

/* ─── CONTACT FORM ──────────────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'جاري الإرسال...';
    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.textContent = 'إرسال الرسالة';
      const success = document.getElementById('form-success');
      if (success) { success.classList.add('show'); setTimeout(() => success.classList.remove('show'), 4000); }
    }, 1200);
  });
}

/* ─── INIT ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initFloatingIcons();
  initContactForm();

  // Modal close events
  const overlay = document.getElementById('product-modal');
  if (overlay) {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeProductModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeProductModal(); });
  }

  // Load latest products on homepage
  const grid = document.getElementById('latest-products-grid');
  if (grid) {
    loadLatestProducts(grid);
  }

  // Stagger reveal with a small delay
  setTimeout(initReveal, 100);
});

function loadLatestProducts(grid) {
  const products = getProducts();
  const latest = products.slice(-6).reverse();

  if (latest.length === 0) {
    grid.innerHTML = `<div class="empty-state">
      <span class="empty-state-icon">📦</span>
      <h3>لا توجد منتجات حتى الآن</h3>
      <p>تفضل بزيارة لوحة الإدارة لإضافة منتجات جديدة</p>
    </div>`;
    return;
  }

  grid.innerHTML = latest.map(p => buildProductCard(p)).join('');
  setTimeout(initReveal, 50);
}

// Expose globally
window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;
window.showToast = showToast;
window.getProducts = getProducts;
window.saveProducts = saveProducts;
window.buildProductCard = buildProductCard;
window.getCategoryIcon = getCategoryIcon;
window.formatPrice = formatPrice;
window.getStockStatus = getStockStatus;
window.initReveal = initReveal;
