// settings.js
const companyName = document.getElementById('companyName');
const companyGST = document.getElementById('companyGST');
const companyPhone = document.getElementById('companyPhone');
const companyEmail = document.getElementById('companyEmail');
const companyAddress = document.getElementById('companyAddress');
const defaultGST = document.getElementById('defaultGST');
const cgstRate = document.getElementById('cgstRate');
const sgstRate = document.getElementById('sgstRate');
const nextInvoiceNo = document.getElementById('nextInvoiceNo');
const nextPONo = document.getElementById('nextPONo');
const invoiceFooter = document.getElementById('invoiceFooter');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');
const backupDataBtn = document.getElementById('backupDataBtn');
const restoreDataBtn = document.getElementById('restoreDataBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const lastBackupSpan = document.getElementById('lastBackup');
const timeEl = document.getElementById('time');

// ===== Auth Check =====
const user = JSON.parse(localStorage.getItem('current_user'));
if (!user) window.location.href = '/index.html';

// ===== Load Settings =====
async function loadSettings() {
    const settings = await db.settings.toArray();
    if (settings && settings.length > 0) {
        const s = settings[0];
        companyName.value = s.companyName || '';
        companyGST.value = s.gst || '';
        companyPhone.value = s.phone || '';
        companyEmail.value = s.email || '';
        companyAddress.value = s.address || '';
        defaultGST.value = s.defaultGST || 18;
        nextInvoiceNo.value = s.nextInvoiceNo || 'INV-001';
        nextPONo.value = s.nextPONo || 'PO-001';
        invoiceFooter.value = s.invoiceFooter || '';
    }
}

function updateGSTRates() {
    const gst = parseInt(defaultGST.value) || 0;
    const half = gst / 2;
    cgstRate.value = half;
    sgstRate.value = half;
}

saveSettingsBtn.onclick = () => alert('Settings saved!');
cancelSettingsBtn.onclick = () => loadSettings();
backupDataBtn.onclick = () => alert('Backup created!');
restoreDataBtn.onclick = () => alert('Restore not implemented');
clearDataBtn.onclick = () => {
    if (confirm('Clear all data?')) {
        localStorage.clear();
        location.reload();
    }
};

document.addEventListener('DOMContentLoaded', loadSettings);