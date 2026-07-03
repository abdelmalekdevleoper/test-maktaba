/* ─── ADMIN PANEL ───────────────────────────────────────────── */

let editingId = null;
let selectedImage = '';
let tableSearch = '';

const CATEGORIES_LIST = [
  'كتب', 'دفاتر', 'أقلام', 'محافظ', 'حقائب',
  'آلات حاسبة', 'ألوان', 'طباعة', 'أوراق', 'أدوات مدرسية', 'لوازم مكتبية', 'أخرى'
];

function generateId() {
  return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
}

/* ─── STATS ─────────────────────────────────────────────────── */
function updateStats() {
  const products = window.getProducts();
  const total = products.length;
  const totalStock = products.reduce((s, p) => s + parseInt(p.stock || 0), 0);
  const cats = new Set(products.map(p => p.category)).size;

  const el = (id) => document.getElementById(id);
  if (el('stat-total')) el('stat-total').textContent = total;
  if (el('stat-stock')) el('stat-stock').textContent = totalStock;
  if (el('stat-cats')) el('stat-cats').textContent = cats;
}

/* ─── IMAGE UPLOAD ──────────────────────────────────────────── */
function initImageUpload() {
  const box = document.getElementById('img-preview-box');
  const input = document.getElementById('img-input');
  const clearBtn = document.getElementById('img-clear-btn');
  if (!box || !input) return;

  box.addEventListener('click', (e) => {
    if (e.target !== clearBtn && !clearBtn.contains(e.target)) {
      input.click();
    }
  });

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.showToast('يرجى اختيار ملف صورة صالح', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      window.showToast('حجم الصورة يجب أن يكون أقل من 5MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      selectedImage = ev.target.result;
      renderPreviewBox();
    };
    reader.readAsDataURL(file);
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedImage = '';
      input.value = '';
      renderPreviewBox();
    });
  }
}

function renderPreviewBox() {
  const box = document.getElementById('img-preview-box');
  const clearBtn = document.getElementById('img-clear-btn');
  if (!box) return;
  if (selectedImage) {
    box.innerHTML = `
      <img src="${selectedImage}" alt="معاينة">
      <button class="img-clear-btn" id="img-clear-btn" onclick="clearImage(event)" title="إزالة الصورة">✕</button>
    `;
    box.querySelector('.img-clear-btn').style.display = 'flex';
    // Re-attach the clear button
    document.getElementById('img-clear-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      selectedImage = '';
      const input = document.getElementById('img-input');
      if (input) input.value = '';
      renderPreviewBox();
    });
  } else {
    box.innerHTML = `
      <div class="upload-icon">🖼️</div>
      <div class="upload-hint">انقر لرفع صورة المنتج<br><small>PNG, JPG, WEBP — أقل من 5MB</small></div>
      <button class="img-clear-btn" id="img-clear-btn" style="display:none">✕</button>
    `;
  }
}

window.clearImage = function(e) {
  if (e) e.stopPropagation();
  selectedImage = '';
  const input = document.getElementById('img-input');
  if (input) input.value = '';
  renderPreviewBox();
};

/* ─── FORM ──────────────────────────────────────────────────── */
function resetForm() {
  editingId = null;
  selectedImage = '';
  const form = document.getElementById('product-form');
  if (form) form.reset();
  renderPreviewBox();
  const titleEl = document.getElementById('form-title');
  if (titleEl) titleEl.textContent = '➕ إضافة منتج جديد';
  const cancelBtn = document.getElementById('cancel-btn');
  if (cancelBtn) cancelBtn.style.display = 'none';
  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn) submitBtn.textContent = 'حفظ المنتج';
}

function fillForm(product) {
  editingId = product.id;
  selectedImage = product.image || '';
  const f = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
  f('prod-name', product.name);
  f('prod-category', product.category);
  f('prod-price', product.price);
  f('prod-stock', product.stock);
  f('prod-desc', product.description || '');
  renderPreviewBox();
  const titleEl = document.getElementById('form-title');
  if (titleEl) titleEl.textContent = '✏️ تعديل المنتج';
  const cancelBtn = document.getElementById('cancel-btn');
  if (cancelBtn) cancelBtn.style.display = 'inline-flex';
  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn) submitBtn.textContent = 'تحديث المنتج';
  document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleFormSubmit(e) {
  e.preventDefault();
  const g = (id) => document.getElementById(id)?.value?.trim() || '';
  const name = g('prod-name');
  const category = g('prod-category');
  const price = g('prod-price');
  const stock = g('prod-stock');
  const description = g('prod-desc');

  if (!name || !category || !price) {
    window.showToast('يرجى ملء الحقول المطلوبة', 'error');
    return;
  }

  const products = window.getProducts();

  if (editingId) {
    const idx = products.findIndex(p => p.id === editingId);
    if (idx !== -1) {
      products[idx] = { ...products[idx], name, category, price, stock: stock || '0', description, image: selectedImage };
      window.saveProducts(products);
      window.showToast('تم تحديث المنتج بنجاح ✓', 'success');
    }
  } else {
    const newProduct = {
      id: generateId(),
      name, category, price,
      stock: stock || '0',
      description, image: selectedImage,
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    window.saveProducts(products);
    window.showToast('تمت إضافة المنتج بنجاح ✓', 'success');
  }

  resetForm();
  updateStats();
  renderTable();
}

/* ─── TABLE ─────────────────────────────────────────────────── */
function renderTable() {
  const tbody = document.getElementById('products-tbody');
  if (!tbody) return;

  let products = window.getProducts();
  if (tableSearch.trim()) {
    const q = tableSearch.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  }
  // Show newest first
  products = [...products].reverse();

  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="table-empty">
      <span class="icon">📦</span>
      <div>لا توجد منتجات</div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = products.map(p => {
    const icon = window.getCategoryIcon ? window.getCategoryIcon(p.category) : '📦';
    const stockStatus = window.getStockStatus ? window.getStockStatus(p.stock) : { label: p.stock, cls: '' };
    const imgHtml = p.image
      ? `<div class="table-img"><img src="${p.image}" alt="${p.name}"></div>`
      : `<div class="table-img" style="font-size:1.4rem;display:flex;align-items:center;justify-content:center;">${icon}</div>`;
    return `<tr>
      <td>${imgHtml}</td>
      <td><strong>${p.name}</strong></td>
      <td>${p.category}</td>
      <td style="font-weight:700;color:var(--orange)">${parseFloat(p.price).toFixed(2)} درهم</td>
      <td><span class="stock-badge ${stockStatus.cls}">${p.stock} — ${stockStatus.label}</span></td>
      <td>
        <div class="table-actions">
          <button class="action-btn action-edit" onclick="editProduct('${p.id}')" title="تعديل">✏️</button>
          <button class="action-btn action-delete" onclick="deleteProduct('${p.id}')" title="حذف">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

window.editProduct = function(id) {
  const products = window.getProducts();
  const product = products.find(p => p.id === id);
  if (product) fillForm(product);
};

window.deleteProduct = function(id) {
  if (!confirm('هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.')) return;
  const products = window.getProducts().filter(p => p.id !== id);
  window.saveProducts(products);
  if (editingId === id) resetForm();
  updateStats();
  renderTable();
  window.showToast('تم حذف المنتج بنجاح', 'success');
};

/* ─── INIT ──────────────────────────────────────────────────── */
function initAdmin() {
  // Populate category options
  const catSelect = document.getElementById('prod-category');
  if (catSelect) {
    catSelect.innerHTML = `<option value="">اختر الفئة</option>` +
      CATEGORIES_LIST.map(c => `<option value="${c}">${c}</option>`).join('');
  }

  initImageUpload();
  renderPreviewBox();

  const form = document.getElementById('product-form');
  if (form) form.addEventListener('submit', handleFormSubmit);

  const cancelBtn = document.getElementById('cancel-btn');
  if (cancelBtn) cancelBtn.addEventListener('click', resetForm);

  const tableSearchInput = document.getElementById('table-search');
  if (tableSearchInput) {
    tableSearchInput.addEventListener('input', (e) => {
      tableSearch = e.target.value;
      renderTable();
    });
  }

  updateStats();
  renderTable();
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(initAdmin, 100);
});
