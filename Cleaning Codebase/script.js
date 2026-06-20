// login.js - Pure LocalStorage Authentication (No Supabase)
let currentMode = 'signin'; // 'signin' or 'signup'

document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const licensePanel = document.getElementById('licensePanel');
    const authPanel = document.getElementById('authPanel');
    const verifyBtn = document.getElementById('verifyBtn');
    const createNewAccountBtn = document.getElementById('createNewAccount');
    const signinTab = document.getElementById('signinTab');
    const signupTab = document.getElementById('signupTab');
    const authForm = document.getElementById('authForm');
    const nameRow = document.getElementById('nameRow');
    const submitBtn = document.getElementById('submitBtn');
    const licenseInput = document.getElementById('licenseInput');

    // Check if already logged in
    const savedLicense = localStorage.getItem('workspace_license_id');
    const savedUser = localStorage.getItem('current_user');
    
    if (savedLicense && savedUser) {
        // Already has valid license and user, redirect to dashboard
        window.location.href = '/HTML/dashboard.html';
        return;
    }

    // Event Listeners
    verifyBtn.onclick = () => verifyLicense();
    createNewAccountBtn.onclick = showRegisterScreen;
    signinTab.onclick = () => switchMode('signin');
    signupTab.onclick = () => switchMode('signup');
    authForm.onsubmit = handleAuthSubmit;

    // Switch between Sign In and Sign Up modes
    function switchMode(mode) {
        currentMode = mode;
        if (mode === 'signup') {
            nameRow.classList.remove('hidden');
            signupTab.classList.add('active');
            signinTab.classList.remove('active');
            submitBtn.textContent = 'Create Account';
        } else {
            nameRow.classList.add('hidden');
            signinTab.classList.add('active');
            signupTab.classList.remove('active');
            submitBtn.textContent = 'Sign In';
        }
        hideMsg('authMsg');
    }

    // Show registration screen
    function showRegisterScreen() {
        switchMode('signup');
        licensePanel.classList.add('hidden');
        authPanel.classList.remove('hidden');
        document.getElementById('email').value = '';
        document.getElementById('password').value = '';
        document.getElementById('fullName').value = '';
        hideMsg('authMsg');
    }

    // Verify license from input field
    async function verifyLicense() {
        const license = licenseInput.value.trim().toUpperCase();
        if (!license) {
            showMsg('licenseMsg', 'Please enter a valid License ID', 'error');
            return;
        }

        // Get all users from localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Find user with this license
        const user = users.find(u => u.license_id === license);
        
        if (user) {
            // License valid - save to localStorage
            localStorage.setItem('workspace_license_id', license);
            localStorage.setItem('current_user', JSON.stringify(user));
            
            showMsg('licenseMsg', 'License verified successfully! Redirecting...', 'success');
            
            setTimeout(() => {
                window.location.href = '/HTML/dashboard.html';
            }, 1000);
        } else {
            showMsg('licenseMsg', 'Invalid License ID. Please check or create a new account.', 'error');
        }
    }

    // Handle Sign In / Sign Up
    async function handleAuthSubmit(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        const fullName = document.getElementById('fullName')?.value.trim();

        if (!email || !password) {
            showMsg('authMsg', 'Email and password are required', 'error');
            return;
        }

        if (currentMode === 'signup' && password.length < 6) {
            showMsg('authMsg', 'Password must be at least 6 characters', 'error');
            return;
        }

        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        try {
            // Get existing users
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            
            if (currentMode === 'signup') {
                // Check if email already exists
                const existingUser = users.find(u => u.email === email);
                if (existingUser) {
                    showMsg('authMsg', 'Email already registered. Please sign in instead.', 'error');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    return;
                }
                
                // Generate new license ID
                const newLicense = generateLicenseId();
                
                // Create new user object
                const newUser = {
                    id: Date.now().toString(),
                    email: email,
                    password: password, // In production, hash this!
                    full_name: fullName || email.split('@')[0],
                    license_id: newLicense,
                    created_at: new Date().toISOString()
                };
                
                // Save to localStorage
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('workspace_license_id', newLicense);
                localStorage.setItem('current_user', JSON.stringify(newUser));
                
                showMsg('authMsg', `Account created! Your License ID: ${newLicense}`, 'success');
                
                setTimeout(() => {
                    window.location.href = '/HTML/dashboard.html';
                }, 2000);
            } else {
                // Sign In
                const user = users.find(u => u.email === email && u.password === password);
                
                if (user) {
                    localStorage.setItem('workspace_license_id', user.license_id);
                    localStorage.setItem('current_user', JSON.stringify(user));
                    
                    showMsg('authMsg', 'Login successful! Redirecting...', 'success');
                    
                    setTimeout(() => {
                        window.location.href = '/HTML/dashboard.html';
                    }, 1000);
                } else {
                    showMsg('authMsg', 'Invalid email or password', 'error');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }
        } catch (err) {
            console.error(err);
            showMsg('authMsg', 'Something went wrong: ' + err.message, 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }

    // Generate random license ID (LIC-XXXX-XXXX-XXXX format)
    function generateLicenseId() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const part = () => {
            let str = '';
            for (let i = 0; i < 4; i++) {
                str += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return str;
        };
        return `LIC-${part()}-${part()}-${part()}`;
    }

    // Helper: show message
    function showMsg(elementId, text, type) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = text;
        el.className = `msg ${type}`;
        el.classList.remove('hidden');
        
        if (type === 'success') {
            setTimeout(() => {
                if (el && !el.classList.contains('hidden')) {
                    el.classList.add('hidden');
                }
            }, 3000);
        }
    }

    // Helper: hide message
    function hideMsg(elementId) {
        const el = document.getElementById(elementId);
        if (el) el.classList.add('hidden');
    }
});