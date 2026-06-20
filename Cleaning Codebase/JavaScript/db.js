// db.js — Global IndexedDB Setup (No Export needed)

if (typeof Dexie === 'undefined') {
    console.warn('⚠️ Dexie not loaded. Please include Dexie CDN in your HTML.');
}

window.db = new Dexie('BipinPetroleumDB_v4');

window.db.version(1).stores({
    users: '++id, email, full_name, license_id, balance, status',
    parties: '++id, name, type, gst, phone, email, address',
    products: '++id, code, name, category, stock, minStock, unit, rate, sellingPrice',
    invoices: '++id, invNo, date, customer, items, status, prevPending, receivedAmount, total',
    purchases: '++id, poNo, date, vendor, items, status, prevDues, total',
    transactions: '++id, party, type, amount, balanceAfter, status, reference, date',
    settings: '++id, companyName, gst, phone, email, address, defaultGST, nextInvoiceNo, nextPONo, invoiceFooter, cgst, sgst, bankAccountHolder, bankAccountNo, bankName, bankBranch, bankIfsc, bankUpi'
});

console.log('✅ IndexedDB ready (global)');