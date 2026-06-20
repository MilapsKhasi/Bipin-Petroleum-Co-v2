// reports.js
const reportPreview = document.getElementById('reportPreview');
const previewTitle = document.getElementById('previewTitle');
const previewContent = document.getElementById('previewContent');
const closePreviewBtn = document.getElementById('closePreviewBtn');
const printReportBtn = document.getElementById('printReportBtn');

// ===== Auth =====
const user = JSON.parse(localStorage.getItem('current_user'));
if (!user) window.location.href = '/index.html';

// ===== Load Data =====
async function loadReportData() {
    const invoices = await db.invoices.toArray();
    const purchases = await db.purchases.toArray();
    const products = await db.products.toArray();
    const parties = await db.parties.toArray();
    window._reportData = { invoices, purchases, products, parties };
    console.log('✅ Report data ready');
}

// ===== Sales Report =====
function generateSalesReport() {
    const data = window._reportData || {};
    const invoices = data.invoices || [];
    if (invoices.length === 0) {
        previewContent.innerHTML = '<p style="text-align:center;padding:40px;">No sales data</p>';
        return;
    }
    let total = 0;
    let tableHtml = `<table class="preview-table"><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>`;
    invoices.forEach(inv => {
        total += inv.total || 0;
        tableHtml += `<tr><td>${inv.invNo}</td><td>${inv.customer}</td><td>${inv.date}</td><td>₹${inv.total || 0}</td><td>${inv.status}</td></tr>`;
    });
    tableHtml += `</tbody></table><p><strong>Total Sales: ₹${total}</strong></p>`;
    previewContent.innerHTML = tableHtml;
}

// ===== Stock Report =====
function generateStockReport() {
    const data = window._reportData || {};
    const products = data.products || [];
    if (products.length === 0) {
        previewContent.innerHTML = '<p style="text-align:center;padding:40px;">No stock data</p>';
        return;
    }
    let totalValue = 0;
    let tableHtml = `<table class="preview-table"><thead><tr><th>Product</th><th>Stock</th><th>Rate</th><th>Value</th><th>Status</th></tr></thead><tbody>`;
    products.forEach(p => {
        const value = (p.stock || 0) * (p.rate || 0);
        totalValue += value;
        const status = (p.stock || 0) <= (p.minStock || 0) ? 'Low' : 'Good';
        tableHtml += `<tr><td>${p.name}</td><td>${p.stock || 0}</td><td>₹${p.rate || 0}</td><td>₹${value}</td><td>${status}</td></tr>`;
    });
    tableHtml += `</tbody></table><p><strong>Total Stock Value: ₹${totalValue}</strong></p>`;
    previewContent.innerHTML = tableHtml;
}

// ===== GST Report =====
function generateGSTReport() {
    const data = window._reportData || {};
    const invoices = data.invoices || [];
    const purchases = data.purchases || [];
    let salesGST = 0;
    let purchaseGST = 0;
    invoices.forEach(inv => {
        (inv.items || []).forEach(item => {
            salesGST += ((item.rate || 0) * (item.qty || 0)) * ((item.gst || 0) / 100);
        });
    });
    purchases.forEach(p => {
        (p.items || []).forEach(item => {
            purchaseGST += ((item.rate || 0) * (item.qty || 0)) * ((item.gst || 0) / 100);
        });
    });
    const netGST = salesGST - purchaseGST;
    previewContent.innerHTML = `
        <table class="preview-table">
            <thead><tr><th>Particulars</th><th>Amount</th></tr></thead>
            <tbody>
                <tr><td>Sales GST</td><td>₹${salesGST.toFixed(2)}</td></tr>
                <tr><td>Purchase GST</td><td>₹${purchaseGST.toFixed(2)}</td></tr>
                <tr style="border-top:2px solid #ccc;"><td><strong>Net GST Payable</strong></td><td><strong>₹${netGST.toFixed(2)}</strong></td></tr>
            </tbody>
        </table>
    `;
}

// ===== Report Handler =====
function handleReport(type) {
    previewTitle.textContent = type.toUpperCase() + ' Report';
    switch(type) {
        case 'sales': generateSalesReport(); break;
        case 'stock': generateStockReport(); break;
        case 'gst': generateGSTReport(); break;
        default: previewContent.innerHTML = '<p style="text-align:center;padding:40px;">Report not available</p>';
    }
    reportPreview.classList.remove('hidden');
}

closePreviewBtn.onclick = () => reportPreview.classList.add('hidden');
printReportBtn.onclick = () => {
    const content = document.getElementById('previewContent').innerHTML;
    const title = document.getElementById('previewTitle').innerText;
    const win = window.open('', '_blank');
    win.document.write(`<html><head><title>${title}</title><style>body{font-family:Arial;padding:20px;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #ccc;padding:8px;}</style></head><body><h2>${title}</h2>${content}</body></html>`);
    win.document.close();
    win.print();
};

document.querySelectorAll('.btn-report').forEach(btn => {
    btn.onclick = () => handleReport(btn.dataset.report);
});

document.addEventListener('DOMContentLoaded', loadReportData);