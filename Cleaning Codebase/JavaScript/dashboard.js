// dashboard.js
let transactions = [];

// ===== DOM Elements =====
const balanceSpan = document.getElementById('currentBalance');
const addBtn = document.getElementById('addBalanceBtn');
const modal = document.getElementById('balanceModal');
const closeBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelModalBtn');
const saveBtn = document.getElementById('saveBalanceBtn');
const amountInput = document.getElementById('balanceAmount');

// ===== Auth Check =====
const user = JSON.parse(localStorage.getItem('current_user'));
if (!user) window.location.href = '/index.html';

// ===== Load Dashboard Data =====
async function loadDashboardData() {
    const parties = await db.parties.toArray();
    const products = await db.products.toArray();
    const invoices = await db.invoices.toArray();
    transactions = await db.transactions.toArray();

    // Stats
    const totalCompanies = document.querySelector('#totalCompanies');
    if (totalCompanies) totalCompanies.textContent = parties?.length || 0;

    const totalProducts = document.querySelector('#totalProducts');
    if (totalProducts) totalProducts.textContent = products?.length || 0;

    const totalInvoices = document.querySelector('#totalInvoices');
    if (totalInvoices) totalInvoices.textContent = invoices?.length || 0;

    // Recent Transactions
    const tbody = document.getElementById('transactionsTableBody');
    if (tbody && transactions?.length) {
        tbody.innerHTML = transactions.slice(0, 5).map(t => `
            <tr>
                <td>${t.date || ''}</td>
                <td>${t.party || ''}</td>
                <td><span class="badge ${t.type === 'Received' ? 'green' : 'red'}">${t.type || ''}</span></td>
                <td>₹${t.amount || 0}</td>
                <td>₹${t.balanceAfter || 0}</td>
                <td><span class="badge green">${t.status || 'Completed'}</span></td>
            </tr>
        `).join('');
    } else if (tbody) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:40px;">No transactions yet</td></tr>';
    }

    // Balance
    const savedBalance = localStorage.getItem('opening_balance');
    if (savedBalance && !isNaN(parseFloat(savedBalance)) && balanceSpan) {
        balanceSpan.innerText = '₹' + parseFloat(savedBalance).toFixed(2);
    }
}

// ===== Modal Functions =====
function openModal() {
    if (modal) {
        modal.classList.remove('hidden');
        amountInput.value = '';
    }
}

function closeModal() {
    if (modal) modal.classList.add('hidden');
}

if (addBtn) addBtn.onclick = openModal;
if (closeBtn) closeBtn.onclick = closeModal;
if (cancelBtn) cancelBtn.onclick = closeModal;

// ===== Save Balance =====
if (saveBtn) {
    saveBtn.onclick = () => {
        let amount = amountInput.value;
        if (!amount || amount <= 0) {
            alert('Enter valid amount');
            return;
        }

        let current = localStorage.getItem('opening_balance');
        let currentNum = 0;
        if (current && !isNaN(parseFloat(current))) {
            currentNum = parseFloat(current);
        }

        let newBalance = currentNum + parseFloat(amount);

        if (balanceSpan) {
            balanceSpan.innerText = '₹' + newBalance.toFixed(2);
        }
        localStorage.setItem('opening_balance', newBalance);
        closeModal();

        // Add transaction
        addTransaction('Opening Balance', 'Received', parseFloat(amount), newBalance, 'Completed');
    };
}

// ===== Add Transaction =====
async function addTransaction(party, type, amount, balanceAfter, status) {
    const newTransaction = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('en-IN'),
        party: party,
        type: type,
        amount: amount,
        balanceAfter: balanceAfter,
        status: status
    };
    await db.transactions.add(newTransaction);
    transactions.push(newTransaction);
    loadDashboardData();
}

// ===== Click outside to close =====
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

// ===== Time Update =====
function updateTime() {
    const t = document.getElementById('time');
    if (t) t.innerText = new Date().toLocaleTimeString();
}
updateTime();
setInterval(updateTime, 1000);

// ===== Logout =====
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.onclick = () => {
        localStorage.removeItem('current_user');
        window.location.href = '/index.html';
    };
}

document.addEventListener('DOMContentLoaded', loadDashboardData);