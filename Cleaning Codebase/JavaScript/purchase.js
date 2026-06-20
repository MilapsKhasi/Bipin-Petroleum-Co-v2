// purchase.js
let purchases = [];
let editingId = null;

const searchInput = document.getElementById('searchInput');
const addNewPurchaseBtn = document.getElementById('addNewPurchaseBtn');
const modal = document.getElementById('purchaseModal');
const viewModal = document.getElementById('viewModal');
const modalTitle = document.getElementById('modalTitle');
const purchaseForm = document.getElementById('purchaseForm');
const purchaseId = document.getElementById('purchaseId');
const poNo = document.getElementById('poNo');
const poDate = document.getElementById('poDate');
const poVendor = document.getElementById('poVendor');
const poStatus = document.getElementById('poStatus');
const itemsBody = document.getElementById('itemsBody');
const addRowBtn = document.getElementById('addRowBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const closeViewModalBtn = document.getElementById('closeViewModalBtn');
const closeViewBtn = document.getElementById('closeViewBtn');
const viewContent = document.getElementById('viewContent');
const timeEl = document.getElementById('time');
const taxableAmountSpan = document.getElementById('taxableAmount');
const cgstAmountSpan = document.getElementById('cgstAmount');
const sgstAmountSpan = document.getElementById('sgstAmount');
const grandTotalSpan = document.getElementById('grandTotal');

// ===== Auth =====
const user = JSON.parse(localStorage.getItem('current_user'));
if (!user) window.location.href = '/index.html';

// ===== Calculate =====
function calculateTaxableAmount(items) {
    return items.reduce((sum, item) => sum + (item.rate * item.qty), 0);
}
function calculateCGST(taxable) { return taxable * 0.09; }
function calculateSGST(taxable) { return taxable * 0.09; }
function calculateTotal(items) {
    const taxable = calculateTaxableAmount(items);
    return taxable + calculateCGST(taxable) + calculateSGST(taxable);
}
function updateSummary(items) {
    const taxable = calculateTaxableAmount(items);
    const cgst = calculateCGST(taxable);
    const sgst = calculateSGST(taxable);
    const total = taxable + cgst + sgst;
    if (taxableAmountSpan) taxableAmountSpan.innerText = '₹' + taxable.toFixed(2);
    if (cgstAmountSpan) cgstAmountSpan.innerText = '₹' + cgst.toFixed(2);
    if (sgstAmountSpan) sgstAmountSpan.innerText = '₹' + sgst.toFixed(2);
    if (grandTotalSpan) grandTotalSpan.innerText = '₹' + total.toFixed(2);
}

// ===== Load =====
async function loadPurchases() {
    purchases = await db.purchases.toArray();
    renderTable();
}

function renderTable() {
    const tbody = document.querySelector('#purchaseTable tbody');
    if (!tbody) return;
    if (purchases.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:40px;">No purchase orders</td></tr>';
        return;
    }
    tbody.innerHTML = purchases.map(p => `
        <tr>
            <td>${p.poNo || ''}</td>
            <td>${p.date || ''}</td>
            <td>${p.vendor || ''}</td>
            <td>${p.items?.length || 0}</td>
            <td>₹${p.total || 0}</td>
            <td><span class="badge ${p.status === 'DELIVERED' ? 'green' : 'yellow'}">${p.status || 'PENDING'}</span></td>
            <td class="actions">
                <button class="btn-view" data-id="${p.id}">View</button>
                <button class="btn-edit" data-id="${p.id}">Edit</button>
                <button class="btn-delete" data-id="${p.id}">Delete</button>
            </td>
        </tr>
    `).join('');
    attachEvents();
}

function attachEvents() {
    document.querySelectorAll('.btn-view').forEach(btn => btn.onclick = () => openViewModal(btn.dataset.id));
    document.querySelectorAll('.btn-edit').forEach(btn => btn.onclick = () => openEditModal(btn.dataset.id));
    document.querySelectorAll('.btn-delete').forEach(btn => btn.onclick = async () => {
        if (confirm('Delete PO?')) {
            await db.purchases.delete(btn.dataset.id);
            await loadPurchases();
        }
    });
}

// ===== Modal =====
function openAddModal() {
    editingId = null;
    modalTitle.textContent = 'New Purchase Order';
    purchaseId.value = '';
    poNo.value = 'PO-' + String(Date.now()).slice(-6);
    poDate.value = new Date().toISOString().split('T')[0];
    poVendor.value = '';
    poStatus.value = 'PENDING';
    itemsBody.innerHTML = '';
    addItemRow();
    updateSummary([]);
    modal.classList.remove('hidden');
}

function openEditModal(id) {
    const p = purchases.find(i => i.id === id);
    if (!p) return;
    editingId = id;
    modalTitle.textContent = 'Edit Purchase Order';
    purchaseId.value = p.id;
    poNo.value = p.poNo || '';
    poDate.value = p.date || '';
    poVendor.value = p.vendor || '';
    poStatus.value = p.status || 'PENDING';
    itemsBody.innerHTML = '';
    (p.items || []).forEach(item => addItemRow(item));
    updateSummary(p.items || []);
    modal.classList.remove('hidden');
}

function openViewModal(id) {
    const p = purchases.find(i => i.id === id);
    if (!p) return;
    const total = calculateTotal(p.items || []);
    viewContent.innerHTML = `
        <p><strong>PO:</strong> ${p.poNo}</p>
        <p><strong>Date:</strong> ${p.date}</p>
        <p><strong>Vendor:</strong> ${p.vendor}</p>
        <p><strong>Status:</strong> ${p.status}</p>
        <hr>
        <p><strong>Items:</strong> ${p.items?.length || 0}</p>
        <p><strong>Taxable Amount:</strong> ₹${calculateTaxableAmount(p.items || [])}</p>
        <p><strong>CGST (9%):</strong> ₹${calculateCGST(calculateTaxableAmount(p.items || []))}</p>
        <p><strong>SGST (9%):</strong> ₹${calculateSGST(calculateTaxableAmount(p.items || []))}</p>
        <p><strong style="font-size:16px;">Total: ₹${total}</strong></p>
    `;
    viewModal.classList.remove('hidden');
}

function closeModal() { modal.classList.add('hidden'); }
function closeViewModal() { viewModal.classList.add('hidden'); }

// ===== Items =====
function addItemRow(data = null) {
    const row = document.createElement('tr');
    row.className = 'item-row';
    row.innerHTML = `
        <td><input type="text" class="item-name" value="${data?.name || ''}" placeholder="Item" style="width:100px;"></td>
        <td><input type="text" class="item-hsn" value="${data?.hsn || ''}" placeholder="HSN" style="width:80px;"></td>
        <td><input type="number" class="item-rate" value="${data?.rate || 0}" step="0.01" style="width:80px;"></td>
        <td><input type="number" class="item-qty" value="${data?.qty || 1}" step="1" style="width:60px;"></td>
        <td><input type="number" class="item-gst" value="${data?.gst || 18}" step="1" style="width:60px;"></td>
        <td><button type="button" class="btn-remove-row" style="background:none;border:none;color:red;cursor:pointer;">✖</button></td>
    `;
    row.querySelector('.btn-remove-row').onclick = () => {
        if (itemsBody.children.length > 1) row.remove();
        else alert('At least one item');
        updateSummary(getItems());
    };
    row.querySelectorAll('input').forEach(input => {
        input.oninput = () => updateSummary(getItems());
    });
    itemsBody.appendChild(row);
}

function getItems() {
    const items = [];
    itemsBody.querySelectorAll('.item-row').forEach(row => {
        const name = row.querySelector('.item-name').value.trim();
        if (name) {
            items.push({
                name,
                hsn: row.querySelector('.item-hsn').value.trim(),
                rate: parseFloat(row.querySelector('.item-rate').value) || 0,
                qty: parseFloat(row.querySelector('.item-qty').value) || 0,
                gst: parseFloat(row.querySelector('.item-gst').value) || 0
            });
        }
    });
    return items;
}

// ===== Save =====
purchaseForm.onsubmit = async (e) => {
    e.preventDefault();
    const items = getItems();
    if (items.length === 0) return alert('Add at least one item');
    
    const total = calculateTotal(items);
    const data = {
        poNo: poNo.value.trim(),
        date: poDate.value,
        vendor: poVendor.value.trim(),
        status: poStatus.value,
        items: items,
        total: total,
        taxable: calculateTaxableAmount(items)
    };
    if (!data.poNo || !data.date || !data.vendor) return alert('Fill all fields');
    
    if (editingId) {
        await db.purchases.update(editingId, data);
    } else {
        await db.purchases.add(data);
    }
    closeModal();
    await loadPurchases();
};

addRowBtn.onclick = () => addItemRow();
addNewPurchaseBtn.onclick = openAddModal;
closeModalBtn.onclick = closeModal;
cancelModalBtn.onclick = closeModal;
closeViewModalBtn.onclick = closeViewModal;
closeViewBtn.onclick = closeViewModal;

document.addEventListener('DOMContentLoaded', loadPurchases);