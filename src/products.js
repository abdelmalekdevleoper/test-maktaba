/* ─── PRODUCTS PAGE ─────────────────────────────────────────── */

const CATEGORIES = [
  'الكل', 'كتب', 'دفاتر', 'أقلام', 'محافظ', 'حقائب',
  'آلات حاسبة', 'ألوان', 'طباعة', 'أوراق', 'أدوات مدرسية', 'لوازم مكتبية', 'أخرى'
];

let activeCategory = 'الكل';
let searchQuery = '';

function renderFilterTabs() {
  const container = document.getElementById('filter-tabs');
  if (!container) return;
  container.innerHTML = CATEGORIES.map(cat => `
    <button class="filter-tab ${cat === activeCategory ? 'active' : ''}" onclick="setCategory('${cat}')">${cat}</button>
  `).join('');
}

function setCategory(cat) {
  activeCategory = cat;
  renderFilterTabs();
  renderProducts();
}

function getFilteredProducts() {
  let products = window.getProducts ? window.getProducts() : [];
  if (activeCategory !== 'الكل') {
    products = products.filter(p => p.category === activeCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  }
  return products;
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  const countEl = document.getElementById('results-count');
  if (!grid) return;

  const products = getFilteredProducts();

  if (countEl) {
    countEl.innerHTML = `عرض <span>${products.length}</span> منتج`;
  }

  if (products.length === 0) {
    grid.innerHTML = `<div class="empty-state">
      <span class="empty-state-icon">🔍</span>
      <h3>لا توجد نتائج</h3>
      <p>جرب تغيير الفئة أو كلمة البحث</p>
    </div>`;
    return;
  }

  grid.innerHTML = products.map(p => window.buildProductCard ? window.buildProductCard(p) : '').join('');
  setTimeout(() => window.initReveal && window.initReveal(), 50);
}

function initProductsPage() {
  renderFilterTabs();
  renderProducts();

  // Search
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Wait for script.js to init first
  setTimeout(initProductsPage, 100);
});

window.setCategory = setCategory;
