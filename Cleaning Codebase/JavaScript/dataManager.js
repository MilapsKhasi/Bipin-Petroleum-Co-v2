// JavaScript/dataManager.js — Data Manager (IndexedDB + Fallback)

// ============================================
// GENERIC CRUD FUNCTIONS
// ============================================

// Get all data from a table
async function getData(tableName) {
    try {
        return await db[tableName].toArray();
    } catch (err) {
        console.error(`Error loading ${tableName}:`, err);
        return [];
    }
}

// Add data to a table
async function addData(tableName, data) {
    try {
        return await db[tableName].add(data);
    } catch (err) {
        console.error(`Error adding to ${tableName}:`, err);
        return null;
    }
}

// Update data in a table
async function updateData(tableName, id, data) {
    try {
        return await db[tableName].update(id, data);
    } catch (err) {
        console.error(`Error updating ${tableName}:`, err);
        return false;
    }
}

// Delete data from a table
async function deleteData(tableName, id) {
    try {
        return await db[tableName].delete(id);
    } catch (err) {
        console.error(`Error deleting from ${tableName}:`, err);
        return false;
    }
}

// Get single record by ID
async function getById(tableName, id) {
    try {
        return await db[tableName].get(id);
    } catch (err) {
        console.error(`Error getting from ${tableName}:`, err);
        return null;
    }
}

// ============================================
// TABLE-SPECIFIC FUNCTIONS (Optional)
// ============================================

// SEARCH INVOICES
async function searchInvoices(searchTerm) {
    try {
        return await db.invoices
            .where('customer')
            .startsWithIgnoreCase(searchTerm)
            .toArray();
    } catch (err) {
        console.error('Search error:', err);
        return [];
    }
}

// GET INVOICES BY STATUS
async function getInvoicesByStatus(status) {
    try {
        return await db.invoices
            .where('status')
            .equals(status)
            .toArray();
    } catch (err) {
        console.error('Error:', err);
        return [];
    }
}

// GET PRODUCTS BY CATEGORY
async function getProductsByCategory(category) {
    try {
        return await db.products
            .where('category')
            .equals(category)
            .toArray();
    } catch (err) {
        console.error('Error:', err);
        return [];
    }
}

// GET PARTIES BY TYPE (Customer/Vendor)
async function getPartiesByType(type) {
    try {
        return await db.parties
            .where('type')
            .equals(type)
            .toArray();
    } catch (err) {
        console.error('Error:', err);
        return [];
    }
}

// ============================================
// EXPORTS
// ============================================

// Make functions available globally
window._db = {
    getData,
    addData,
    updateData,
    deleteData,
    getById,
    searchInvoices,
    getInvoicesByStatus,
    getProductsByCategory,
    getPartiesByType
};

console.log('✅ Data Manager ready');