// stock.js
let products = [];
let editingId = null;

const searchInput = document.getElementById('searchInput');
const addNewProductBtn = document.getElementById('addNewProductBtn');
const modal = document.getElementById('productModal');
const modalTitle = document.getElementById('modalTitle');
const productForm = document.getElementById('productForm');
const productId = document.getElementById('productId');
const productCode = document.getElementById('productCode');
const productName = document.getElementById('productName');
const productCategory = document.getElementById('productCategory');
const productStock = document.getElementById('productStock');
const productMinStock = document.getElementById('productMinStock');
const productUnit = document.getElementById('productUnit');
const productPurchaseRate = document.getElementById('productPurchaseRate');
const productSellingPrice = document.getElementById('productSellingPrice');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const timeEl = document.getElementById('time');
const totalProductsEl = document.getElementById('totalProducts');
const totalStockValueEl = document.getElementById('totalStockValue');
const lowStockCountEl = document.getElementById('lowStockCount');
const outOfStockCountEl = document.getElementById('outOfStockCount');

// ===== Auth =====
const user = JSON.parse(localStorage.getItem('current_user'));
if (!user) window.location.href = '/index.html';

// ===== Load =====
async function loadProducts() {
    products = await db.products.toArray();
    renderTable();
    updateStats();
}

function renderTable() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center; padding:40px;">No products</td></tr>';
        return;
    }
    tbody.innerHTML = products.map(p => {
        const stock = p.stock || 0;
        const minStock = p.minStock || 0;
        const status = stock <= minStock ? 'Low' : 'Good';
        const statusClass = status === 'Low' ? 'red' : 'green';
        const value = stock * (p.rate || 0);
        return `
        <tr>
            <td>${p.code || ''}</td>
            <td><strong>${p.name || ''}</strong></td>
            <td>${p.category || ''}</td>
            <td>${stock}</td>
            <td>${minStock}</td>
            <td>${p.unit || ''}</td>
            <td>₹${p.rate || 0}</td>
            <td>₹${value.toLocaleString()}</td>
            <td><span class="badge ${statusClass}">${status}</span></td>
            <td class="actions">
                <button class="btn-edit" data-id="${p.id}">Edit</button>
                <button class="btn-delete" data-id="${p.id}">Delete</button>
            </td>
        </tr>
    `}).join('');
    attachEvents();
}

function attachEvents() {
    document.querySelectorAll('.btn-edit').forEach(btn => btn.onclick = () => openEditModal(btn.dataset.id));
    document.querySelectorAll('.btn-delete').forEach(btn => btn.onclick = async () => {
        if (confirm('Delete product?')) {
            await db.products.delete(btn.dataset.id);
            await loadProducts();
        }
    });
}

function updateStats() {
    totalProductsEl.textContent = products.length;
    const totalValue = products.reduce((s, p) => s + ((p.stock || 0) * (p.rate || 0)), 0);
    totalStockValueEl.textContent = '₹' + totalValue.toLocaleString();
    lowStockCountEl.textContent = products.filter(p => (p.stock || 0) <= (p.minStock || 0) && (p.stock || 0) > 0).length;
    outOfStockCountEl.textContent = products.filter(p => (p.stock || 0) === 0).length;
}

// ===== Modal =====
function openAddModal() {
    editingId = null;
    modalTitle.textContent = 'Add Product';
    productId.value = '';
    productCode.value = '';
    productName.value = '';
    productCategory.value = '';
    productStock.value = 0;
    productMinStock.value = 0;
    productUnit.value = 'Ltr';
    productPurchaseRate.value = 0;
    productSellingPrice.value = 0;
    modal.classList.remove('hidden');
}

function openEditModal(id) {
    const p = products.find(i => i.id === id);
    if (!p) return;
    editingId = id;
    modalTitle.textContent = 'Edit Product';
    productId.value = p.id;
    productCode.value = p.code || '';
    productName.value = p.name || '';
    productCategory.value = p.category || '';
    productStock.value = p.stock || 0;
    productMinStock.value = p.minStock || 0;
    productUnit.value = p.unit || 'Ltr';
    productPurchaseRate.value = p.rate || 0;
    productSellingPrice.value = p.sellingPrice || 0;
    modal.classList.remove('hidden');
}

function closeModal() { modal.classList.add('hidden'); }

// ===== Save =====
productForm.onsubmit = async (e) => {
    e.preventDefault();
    const data = {
        code: productCode.value.trim().toUpperCase(),
        name: productName.value.trim(),
        category: productCategory.value,
        stock: parseInt(productStock.value) || 0,
        minStock: parseInt(productMinStock.value) || 0,
        unit: productUnit.value,
        rate: parseFloat(productPurchaseRate.value) || 0,
        sellingPrice: parseFloat(productSellingPrice.value) || 0
    };
    if (!data.code || !data.name || !data.category) return alert('Fill all required fields');
    
    if (editingId) {
        await db.products.update(editingId, data);
    } else {
        await db.products.add(data);
    }
    closeModal();
    await loadProducts();
};

addNewProductBtn.onclick = openAddModal;
closeModalBtn.onclick = closeModal;
cancelModalBtn.onclick = closeModal;
searchInput.oninput = () => renderTable();

document.addEventListener('DOMContentLoaded', loadProducts);