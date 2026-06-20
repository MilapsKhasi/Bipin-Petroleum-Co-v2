// purchase-license.js - Purchase License Screen

import { supabase } from '../../JavaScript/supabase.js';
import { checkAuth } from '../../JavaScript/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    // ========== DOM ELEMENTS ==========
    let selectedPlan = null;
    let currentUser = null;

    const planCards = document.querySelectorAll('.plan-card');
    const accountSection = document.getElementById('accountSection');
    const paymentSection = document.getElementById('paymentSection');
    const licensePopup = document.getElementById('licensePopup');

    // Account Form
    const accountForm = document.getElementById('accountForm');
    const accFullName = document.getElementById('accFullName');
    const accEmail = document.getElementById('accEmail');
    const accPhone = document.getElementById('accPhone');
    const accCompany = document.getElementById('accCompany');
    const accPassword = document.getElementById('accPassword');
    const accConfirmPassword = document.getElementById('accConfirmPassword');
    const createAccountBtn = document.getElementById('createAccountBtn');

    // Existing Login
    const showLoginFormBtn = document.getElementById('showLoginFormBtn');
    const existingLoginForm = document.getElementById('existingLoginForm');
    const loginEmailExisting = document.getElementById('loginEmailExisting');
    const loginPasswordExisting = document.getElementById('loginPasswordExisting');
    const loginExistingBtn = document.getElementById('loginExistingBtn');
    const loginExistingError = document.getElementById('loginExistingError');

    // Payment
    const selectedPlanDisplay = document.getElementById('selectedPlanDisplay');
    const userEmailSpan = document.getElementById('userEmailSpan');
    const payWithRazorpayBtn = document.getElementById('payWithRazorpayBtn');
    const payBtnText = document.getElementById('payBtnText');
    const payBtnSpinner = document.getElementById('payBtnSpinner');
    const paymentMessage = document.getElementById('paymentMessage');

    // Popup
    const popupLicenseId = document.getElementById('popupLicenseId');
    const popupPlanName = document.getElementById('popupPlanName');
    const popupUserName = document.getElementById('popupUserName');
    const continueToDashboardBtn = document.getElementById('continueToDashboardBtn');

    // Plan prices mapping
    const planPrices = {
        'monthly': { name: 'Monthly', price: 499, type: 'subscription' },
        'yearly': { name: 'Yearly', price: 4999, type: 'subscription' },
        'lifetime-single': { name: 'Lifetime Single', price: 12499, type: 'lifetime' },
        'lifetime-multi': { name: 'Lifetime Multi', price: 24499, type: 'lifetime' },
        'cloud-single': { name: 'Cloud Single', price: 14499, type: 'cloud' },
        'cloud-multi': { name: 'Cloud Multi', price: 29999, type: 'cloud' }
    };

    // ========== PLAN SELECTION ==========
    document.querySelectorAll('.btn-select-plan').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const plan = btn.dataset.plan;
            selectPlan(plan);
        });
    });

    planCards.forEach(card => {
        card.addEventListener('click', () => {
            const plan = card.dataset.plan;
            selectPlan(plan);
        });
    });

    function selectPlan(plan) {
        planCards.forEach(c => c.classList.remove('selected'));
        document.querySelectorAll('.btn-select-plan').forEach(b => b.classList.remove('selected'));

        const card = document.querySelector(`.plan-card[data-plan="${plan}"]`);
        const btn = document.querySelector(`.btn-select-plan[data-plan="${plan}"]`);

        if (card) card.classList.add('selected');
        if (btn) btn.classList.add('selected');

        selectedPlan = plan;

        // Show account section
        accountSection.classList.remove('hidden');
        paymentSection.classList.add('hidden');

        // Pre-fill if trial user exists
        const trialUser = JSON.parse(localStorage.getItem('current_user') || 'null');
        if (trialUser && trialUser.isTrial) {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === trialUser.email);
            if (user) {
                accFullName.value = user.full_name || '';
                accEmail.value = user.email || '';
                accPhone.value = user.phone || '';
                accCompany.value = user.company_name || '';
            }
        }
    }

    // ========== ACCOUNT CREATION ==========
    accountForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = accFullName.value.trim();
        const email = accEmail.value.trim().toLowerCase();
        const phone = accPhone.value.trim();
        const company = accCompany.value.trim();
        const password = accPassword.value;
        const confirmPassword = accConfirmPassword.value;

        if (!name || !email || !phone || !password || !confirmPassword) {
            alert('Please fill all required fields');
            return;
        }

        if (password.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        // Check if email already exists
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const existingUser = users.find(u => u.email === email);

        if (existingUser) {
            alert('Email already registered. Please login or use a different email.');
            return;
        }

        // Create user
        currentUser = {
            id: Date.now().toString(),
            email: email,
            password: password,
            full_name: name,
            phone: phone,
            company_name: company,
            isTrial: false,
            status: 'pending_payment',
            created_at: new Date().toISOString()
        };

        // Save temporarily
        users.push(currentUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Proceed to payment
        activateManualLicense(currentUser.email, selectedPlan);
    });

    // ========== EXISTING LOGIN ==========
    showLoginFormBtn.addEventListener('click', () => {
        existingLoginForm.classList.toggle('hidden');
    });

    loginExistingBtn.addEventListener('click', () => {
        const email = loginEmailExisting.value.trim().toLowerCase();
        const password = loginPasswordExisting.value;

        if (!email || !password) {
            showExistingLoginError('Please enter email and password');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            showExistingLoginError('Invalid email or password');
            return;
        }

        // Check if trial expired
        if (user.isTrial && user.trialExpiry) {
            const expiryDate = new Date(user.trialExpiry);
            if (new Date() > expiryDate) {
                showExistingLoginError('Your trial has expired. Please purchase a license.');
                return;
            }
        }

        currentUser = user;
        activateManualLicense(user);
    });

    function showExistingLoginError(message) {
        loginExistingError.textContent = message;
        loginExistingError.classList.remove('hidden');
        setTimeout(() => {
            loginExistingError.classList.add('hidden');
        }, 3000);
    }

    // ========== PROCEED TO PAYMENT ==========
    function activateManualLicense(email, plan) {
        const licenseId = 'LIC-' + Date.now().toString().slice(-8);

        // Update user in localStorage
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email);
        if (user) {
            user.license_id = licenseId;
            user.plan = plan;
            user.status = 'active';
            user.payment_method = 'cash';
            localStorage.setItem('users', JSON.stringify(users));
        }

        alert(`✅ License activated!\nLicense ID: ${licenseId}`);
        window.location.href = '/HTML/dashboard.html';
    }

    // ========== RAZORPAY PAYMENT ==========
    payWithRazorpayBtn.addEventListener('click', () => {
        if (!selectedPlan || !currentUser) return;

        const planInfo = planPrices[selectedPlan];
        const amount = planInfo.price * 100; // Razorpay needs paise

        payBtnText.classList.add('hidden');
        payBtnSpinner.classList.remove('hidden');

        // Razorpay Options
        const options = {
            key: 'rzp_live_xxxxxxxxxxxxxxxx', // Papa ke account ka key
            amount: amount,
            currency: 'INR',
            name: 'Bipin Petroleum Co.',
            description: `License: ${planInfo.name}`,
            image: '', // Optional logo
            prefill: {
                name: currentUser.full_name,
                email: currentUser.email,
                contact: currentUser.phone
            },
            notes: {
                plan: selectedPlan,
                user_id: currentUser.id
            },
            theme: {
                color: '#2563EB'
            },
            modal: {
                ondismiss: function () {
                    payBtnText.classList.remove('hidden');
                    payBtnSpinner.classList.add('hidden');
                }
            }
        };

        // Open Razorpay
        const razorpay = new Razorpay(options);

        razorpay.on('payment.success', function (response) {
            console.log('Payment Success:', response);
            activateLicense(currentUser, planInfo, response);
        });

        razorpay.on('payment.error', function (response) {
            console.log('Payment Error:', response);
            showPaymentMessage('Payment failed. Please try again.', 'error');
            payBtnText.classList.remove('hidden');
            payBtnSpinner.classList.add('hidden');
        });

        razorpay.open();
    });

    // ========== ACTIVATE LICENSE ==========
    function activateLicense(user, planInfo, paymentResponse) {
        const licenseId = generateLicenseId(selectedPlan);

        let users = JSON.parse(localStorage.getItem('users') || '[]');
        const index = users.findIndex(u => u.id === user.id);

        if (index !== -1) {
            users[index] = {
                ...users[index],
                license_id: licenseId,
                plan: planInfo.name,
                plan_type: planInfo.type,
                status: 'active',
                isTrial: false,
                purchased_at: new Date().toISOString(),
                payment_id: paymentResponse?.razorpay_payment_id || 'manual',
                expires_at: planInfo.type === 'subscription' || planInfo.type === 'cloud'
                    ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
                    : 'lifetime'
            };
        }

        localStorage.setItem('users', JSON.stringify(users));

        // Set session
        localStorage.setItem('current_user', JSON.stringify({
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            isTrial: false,
            plan: planInfo.name,
            plan_type: planInfo.type
        }));
        localStorage.setItem('workspace_license_id', licenseId);

        // Show popup
        showLicensePopup(licenseId, planInfo.name, user.full_name);

        // Hide payment button spinner
        payBtnText.classList.remove('hidden');
        payBtnSpinner.classList.add('hidden');
    }

    // ========== LICENSE POPUP ==========
    function showLicensePopup(licenseId, planName, userName) {
        popupLicenseId.textContent = licenseId;
        popupPlanName.textContent = planName;
        popupUserName.textContent = userName;
        licensePopup.classList.remove('hidden');
    }

    continueToDashboardBtn.addEventListener('click', () => {
        window.location.href = '../../HTML/dashboard.html';
    });

    // ========== HELPER FUNCTIONS ==========
    function generateLicenseId(plan) {
        const prefixMap = {
            'monthly': 'MON',
            'yearly': 'YRL',
            'lifetime-single': 'LTS',
            'lifetime-multi': 'LTM',
            'cloud-single': 'CLS',
            'cloud-multi': 'CLM'
        };

        const prefix = prefixMap[plan] || 'LIC';
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const part = () => {
            let str = '';
            for (let i = 0; i < 4; i++) {
                str += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return str;
        };
        return `${prefix}-${part()}-${part()}-${part()}`;
    }

    function showPaymentMessage(message, type) {
        paymentMessage.textContent = message;
        paymentMessage.className = `payment-message ${type}`;
        paymentMessage.classList.remove('hidden');
    }
});