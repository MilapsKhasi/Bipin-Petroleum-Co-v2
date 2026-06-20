// free-trial.js - Free Trial Registration

import { loadPartiesFromSupabase, loadProductsFromSupabase, loadInvoicesFromSupabase, loadTransactionsFromSupabase, syncParties, syncProducts, syncInvoices, syncTransactions } from './dataSync.js'
import { getCurrentUserId } from '/JavaScript/supabase.js';
import { checkAuth } from '/JavaScript/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('trialForm');
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const companyName = document.getElementById('companyName');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const submitBtn = document.getElementById('startTrialBtn');

    // Generate trial license ID
    function generateTrialLicenseId() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const part = () => {
            let str = '';
            for (let i = 0; i < 4; i++) {
                str += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return str;
        };
        return `TRIAL-${part()}-${part()}-${part()}`;
    }

    // Get expiry date (7 days from now)
    function getExpiryDate() {
        const date = new Date();
        date.setDate(date.getDate() + 7);
        return date.toISOString();
    }

    // Check if email already registered
    function isEmailRegistered(email) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        return users.some(u => u.email === email);
    }

    // Save trial user
    function saveTrialUser(userData) {
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        users.push(userData);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Set current session
        localStorage.setItem('current_user', JSON.stringify({
            id: userData.id,
            email: userData.email,
            full_name: userData.full_name,
            isTrial: true,
            trialExpiry: userData.trialExpiry
        }));
        localStorage.setItem('workspace_license_id', userData.license_id);
    }

    // Handle form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Validation
        if (!fullName.value.trim()) {
            alert('Please enter your full name');
            fullName.focus();
            return;
        }
        
        if (!email.value.trim()) {
            alert('Please enter your email address');
            email.focus();
            return;
        }
        
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email.value)) {
            alert('Please enter a valid email address');
            email.focus();
            return;
        }
        
        if (isEmailRegistered(email.value)) {
            alert('This email is already registered. Please login or use a different email.');
            email.focus();
            return;
        }
        
        if (!phone.value.trim()) {
            alert('Please enter your phone number');
            phone.focus();
            return;
        }
        
        if (!companyName.value.trim()) {
            alert('Please enter your company name');
            companyName.focus();
            return;
        }
        
        if (!password.value) {
            alert('Please create a password');
            password.focus();
            return;
        }
        
        if (password.value.length < 6) {
            alert('Password must be at least 6 characters');
            password.focus();
            return;
        }
        
        if (password.value !== confirmPassword.value) {
            alert('Passwords do not match');
            confirmPassword.focus();
            return;
        }
        
        // Disable button during processing
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating your trial account...';
        
        // Create trial user
        const trialLicense = generateTrialLicenseId();
        const trialUser = {
            id: Date.now().toString(),
            email: email.value.trim().toLowerCase(),
            password: password.value,
            full_name: fullName.value.trim(),
            phone: phone.value.trim(),
            company_name: companyName.value.trim(),
            license_id: trialLicense,
            isTrial: true,
            trialExpiry: getExpiryDate(),
            created_at: new Date().toISOString(),
            status: 'trial'
        };
        
        // Save user
        saveTrialUser(trialUser);
        
        // Show success message
        alert(`✅ Free trial activated!\n\nLicense ID: ${trialLicense}\nExpires: ${new Date(trialUser.trialExpiry).toLocaleDateString()}\n\nYou will now be redirected to the dashboard.`);
        
        // Redirect to dashboard
        window.location.href = '/HTML/dashboard.html';
    });
});