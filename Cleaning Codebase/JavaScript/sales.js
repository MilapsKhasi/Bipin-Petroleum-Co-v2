// sales.js
let invoices = [];
let editingId = null;

const searchInput = document.getElementById('searchInput');
const addNewInvoiceBtn = document.getElementById('addNewInvoiceBtn');
const modal = document.getElementById('invoiceModal');
const viewModal = document.getElementById('viewModal');
const modalTitle = document.getElementById('modalTitle');
const invoiceForm = document.getElementById('invoiceForm');
const invoiceId = document.getElementById('invoiceId');
const invoiceNo = document.getElementById('invoiceNo');
const invoiceDate = document.getElementById('invoiceDate');
const invoiceCustomer = document.getElementById('invoiceCustomer');
const invoiceStatus = document.getElementById('invoiceStatus');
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

// ===== Calculate Functions =====
function calculateTaxableAmount(items) {
    return items.reduce((sum, item) => sum + (item.rate * item.qty), 0);
}

function calculateCGST(taxable) { return taxable * 0.09; }
function calculateSGST(taxable) { return taxable * 0.09; }

function calculateTotal(items) {
    const taxable = calculateTaxableAmount(items);
    const cgst = calculateCGST(taxable);
    const sgst = calculateSGST(taxable);
    return taxable + cgst + sgst;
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
async function loadInvoices() {
    invoices = await db.invoices.toArray();
    renderTable();
}

function renderTable() {
    const tbody = document.querySelector('#invoicesTable tbody');
    if (!tbody) return;
    if (invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:40px;">No invoices</td></tr>';
        return;
    }
    tbody.innerHTML = invoices.map(inv => `
        <tr>
            <td>${inv.invNo || ''}</td>
            <td>${inv.date || ''}</td>
            <td>${inv.customer || ''}</td>
            <td>${inv.items?.length || 0}</td>
            <td>₹${inv.total || 0}</td>
            <td><span class="badge ${inv.status === 'PAID' ? 'green' : 'yellow'}">${inv.status || 'PENDING'}</span></td>
            <td class="actions">
                <button class="btn-view" data-id="${inv.id}">View</button>
                <button class="btn-edit" data-id="${inv.id}">Edit</button>
                <button class="btn-delete" data-id="${inv.id}">Delete</button>
            </td>
        </tr>
    `).join('');
    attachEvents();
}

function attachEvents() {
    document.querySelectorAll('.btn-view').forEach(btn => btn.onclick = () => openViewModal(btn.dataset.id));
    document.querySelectorAll('.btn-edit').forEach(btn => btn.onclick = () => openEditModal(btn.dataset.id));
    document.querySelectorAll('.btn-delete').forEach(btn => btn.onclick = async () => {
        if (confirm('Delete invoice?')) {
            await db.invoices.delete(btn.dataset.id);
            await loadInvoices();
        }
    });
}

// ===== Modal =====
function openAddModal() {
    editingId = null;
    modalTitle.textContent = 'New Invoice';
    invoiceId.value = '';
    invoiceNo.value = 'INV-' + String(Date.now()).slice(-6);
    invoiceDate.value = new Date().toISOString().split('T')[0];
    invoiceCustomer.value = '';
    invoiceStatus.value = 'PENDING';
    itemsBody.innerHTML = '';
    addItemRow();
    updateSummary([]);
    modal.classList.remove('hidden');
}

function openEditModal(id) {
    const inv = invoices.find(i => i.id === id);
    if (!inv) return;
    editingId = id;
    modalTitle.textContent = 'Edit Invoice';
    invoiceId.value = inv.id;
    invoiceNo.value = inv.invNo || '';
    invoiceDate.value = inv.date || '';
    invoiceCustomer.value = inv.customer || '';
    invoiceStatus.value = inv.status || 'PENDING';
    itemsBody.innerHTML = '';
    (inv.items || []).forEach(item => addItemRow(item));
    updateSummary(inv.items || []);
    modal.classList.remove('hidden');
}

function openViewModal(id) {
    const inv = invoices.find(i => i.id === id);
    if (!inv) return;
    const total = calculateTotal(inv.items || []);
    viewContent.innerHTML = `
        <p><strong>Invoice:</strong> ${inv.invNo}</p>
        <p><strong>Date:</strong> ${inv.date}</p>
        <p><strong>Customer:</strong> ${inv.customer}</p>
        <p><strong>Status:</strong> ${inv.status}</p>
        <hr>
        <p><strong>Items:</strong> ${inv.items?.length || 0}</p>
        <p><strong>Taxable Amount:</strong> ₹${calculateTaxableAmount(inv.items || [])}</p>
        <p><strong>CGST (9%):</strong> ₹${calculateCGST(calculateTaxableAmount(inv.items || []))}</p>
        <p><strong>SGST (9%):</strong> ₹${calculateSGST(calculateTaxableAmount(inv.items || []))}</p>
        <p><strong style="font-size:16px;">Total: ₹${total}</strong></p>
        <hr>
        <button onclick="printInvoice('${inv.id}')" class="btn-primary">🖨️ Print Invoice</button>
    `;
    viewModal.classList.remove('hidden');
}

function closeModal() { modal.classList.add('hidden'); }
function closeViewModal() { viewModal.classList.add('hidden'); }

// ===== Print Invoice =====
window.printInvoice = function(id) {
    const inv = invoices.find(i => i.id === id);
    if (!inv) return;
    const total = calculateTotal(inv.items || []);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html><head><title>Invoice ${inv.invNo}</title>
        <style>body{font-family:Arial;padding:20px;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #ccc;padding:8px;text-align:left;} th{background:#f0f0f0;}</style>
        </head><body>
        <h2>INVOICE</h2>
        <p><strong>Invoice No:</strong> ${inv.invNo}</p>
        <p><strong>Date:</strong> ${inv.date}</p>
        <p><strong>Customer:</strong> ${inv.customer}</p>
        <p><strong>Status:</strong> ${inv.status}</p>
        <hr>
        <table>
            <tr><th>Item</th><th>Rate</th><th>QTY</th><th>GST</th><th>Total</th></tr>
            ${(inv.items || []).map(i => `
                <tr><td>${i.name}</td><td>₹${i.rate}</td><td>${i.qty}</td><td>${i.gst}%</td><td>₹${(i.rate * i.qty) + ((i.rate * i.qty) * i.gst / 100)}</td></tr>
            `).join('')}
        </table>
        <p><strong>Total: ₹${total}</strong></p>
        <hr>
        <p>Thank you for your business!</p>
        </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
};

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
    
    // Update summary on change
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
invoiceForm.onsubmit = async (e) => {
    e.preventDefault();
    const items = getItems();
    if (items.length === 0) return alert('Add at least one item');
    
    const taxable = calculateTaxableAmount(items);
    const total = calculateTotal(items);
    
    const data = {
        invNo: invoiceNo.value.trim(),
        date: invoiceDate.value,
        customer: invoiceCustomer.value.trim(),
        status: invoiceStatus.value,
        items: items,
        total: total,
        taxable: taxable
    };
    
    if (!data.invNo || !data.date || !data.customer) return alert('Fill all fields');
    
    if (editingId) {
        await db.invoices.update(editingId, data);
    } else {
        await db.invoices.add(data);
    }
    closeModal();
    await loadInvoices();
};

addRowBtn.onclick = () => addItemRow();
addNewInvoiceBtn.onclick = openAddModal;
closeModalBtn.onclick = closeModal;
cancelModalBtn.onclick = closeModal;
closeViewModalBtn.onclick = closeViewModal;
closeViewBtn.onclick = closeViewModal;

document.addEventListener('DOMContentLoaded', loadInvoices);