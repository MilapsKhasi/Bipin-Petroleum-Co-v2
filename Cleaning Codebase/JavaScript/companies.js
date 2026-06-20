// companies.js — No import needed

let parties = [];
let currentType = 'customer';

// ✅ Direct window.db use karo
const db = window.db;

const searchInput = document.getElementById('searchInput');
const addNewCustomerBtn = document.getElementById('addNewCustomerBtn');
const addNewVendorBtn = document.getElementById('addNewVendorBtn');
const customersTable = document.getElementById('customersTable');
const vendorsTable = document.getElementById('vendorsTable');
const customerTab = document.getElementById('customerTab');
const vendorTab = document.getElementById('vendorTab');
const modal = document.getElementById('partyModal');
const modalTitle = document.getElementById('modalTitle');
const partyForm = document.getElementById('partyForm');
const partyId = document.getElementById('partyId');
const partyTypeHidden = document.getElementById('partyTypeHidden');
const partyName = document.getElementById('partyName');
const partyGst = document.getElementById('partyGst');
const partyPhone = document.getElementById('partyPhone');
const partyEmail = document.getElementById('partyEmail');
const partyAddress = document.getElementById('partyAddress');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');

// ===== Auth =====
const user = JSON.parse(localStorage.getItem('current_user'));
if (!user) window.location.href = '/index.html';

// ===== Load =====
async function loadParties() {
    parties = await db.parties.toArray();
    renderTable();
}

// ===== Render =====
function renderTable() {
    const filtered = parties.filter(p => p.type === currentType);
    const tbody = currentType === 'customer' ? customersTable.querySelector('tbody') : vendorsTable.querySelector('tbody');
    if (!tbody) return;
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:40px;">No records</td></tr>';
        return;
    }
    tbody.innerHTML = filtered.map(p => `
        <tr>
            <td><strong>${p.name || ''}</strong></td>
            <td>${p.gst || '-'}</td>
            <td>${p.phone || ''}</td>
            <td>${p.email || '-'}</td>
            <td>${p.address || '-'}</td>
            <td class="actions">
                <button class="btn-edit" data-id="${p.id}">Edit</button>
                <button class="btn-delete" data-id="${p.id}">Delete</button>
            </td>
        </tr>
    `).join('');
    attachEvents();
}

function attachEvents() {
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.onclick = () => openEditModal(btn.dataset.id);
    });
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.onclick = async () => {
            if (confirm('Delete this party?')) {
                await db.parties.delete(btn.dataset.id);
                await loadParties();
            }
        };
    });
}

// ===== Modal =====
function openAddModal(type) {
    modalTitle.textContent = type === 'customer' ? 'Add Customer' : 'Add Vendor';
    partyId.value = '';
    partyTypeHidden.value = type;
    partyName.value = '';
    partyGst.value = '';
    partyPhone.value = '';
    partyEmail.value = '';
    partyAddress.value = '';
    modal.classList.remove('hidden');
}

function openEditModal(id) {
    const party = parties.find(p => p.id === id);
    if (!party) return;
    modalTitle.textContent = party.type === 'customer' ? 'Edit Customer' : 'Edit Vendor';
    partyId.value = party.id;
    partyTypeHidden.value = party.type;
    partyName.value = party.name || '';
    partyGst.value = party.gst || '';
    partyPhone.value = party.phone || '';
    partyEmail.value = party.email || '';
    partyAddress.value = party.address || '';
    modal.classList.remove('hidden');
}

function closeModal() {
    modal.classList.add('hidden');
}

// ===== Save =====
partyForm.onsubmit = async (e) => {
    e.preventDefault();
    const id = partyId.value;
    const data = {
        type: partyTypeHidden.value,
        name: partyName.value.trim(),
        gst: partyGst.value.trim(),
        phone: partyPhone.value.trim(),
        email: partyEmail.value.trim(),
        address: partyAddress.value.trim()
    };
    if (!data.name || !data.phone) return alert('Name and Phone are required');

    if (id) {
        await db.parties.update(id, data);
    } else {
        await db.parties.add(data);
    }
    closeModal();
    await loadParties();
};

// ===== Switch Tabs =====
function switchToCustomers() {
    currentType = 'customer';
    customersTable.classList.remove('hidden');
    vendorsTable.classList.add('hidden');
    customerTab.classList.add('active');
    vendorTab.classList.remove('active');
    addNewCustomerBtn.classList.remove('hidden');
    addNewVendorBtn.classList.add('hidden');
    renderTable();
}
function switchToVendors() {
    currentType = 'vendor';
    vendorsTable.classList.remove('hidden');
    customersTable.classList.add('hidden');
    vendorTab.classList.add('active');
    customerTab.classList.remove('active');
    addNewVendorBtn.classList.remove('hidden');
    addNewCustomerBtn.classList.add('hidden');
    renderTable();
}

customerTab.onclick = switchToCustomers;
vendorTab.onclick = switchToVendors;
addNewCustomerBtn.onclick = () => openAddModal('customer');
addNewVendorBtn.onclick = () => openAddModal('vendor');
closeModalBtn.onclick = closeModal;
cancelModalBtn.onclick = closeModal;

document.addEventListener('DOMContentLoaded', loadParties);