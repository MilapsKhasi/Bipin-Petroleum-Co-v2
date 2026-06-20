// registration.js - Registration + Login Screen

// ✅ Direct Supabase init (import nahi)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = 'https://lcplkoimhqgzxhmloiaw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjcGxrb2ltaHFnenhobWxvaWF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3MDY4MDYsImV4cCI6MjA5NjI4MjgwNn0.6snnZRhJZFiy8H4etgWXz3FP_FbEZzfiv38J1OCv6Cs'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

console.log('✅ Supabase initialized')

document.addEventListener('DOMContentLoaded', () => {
    // Check if user already logged in
    const currentUser = localStorage.getItem('current_user');
    const license = localStorage.getItem('workspace_license_id');
    
    if (currentUser && license) {
        window.location.href = '../../HTML/dashboard.html';
        return;
    }

    // ========== LOGIN FUNCTIONALITY ==========
    const loginForm = document.getElementById('loginForm');
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const loginError = document.getElementById('loginError');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = loginEmail.value.trim().toLowerCase();
            const password = loginPassword.value;
            
            if (!email || !password) {
                showLoginError('Please enter valid email and password');
                return;
            }
            
            try {
                // Supabase Sign In
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });

                if (error) throw error;

                if (data.session) {
                    localStorage.setItem('current_user', JSON.stringify(data.user));
                    showLoginError('✅ Login successful! Redirecting...');
                    setTimeout(() => {
                        window.location.href = '../../HTML/dashboard.html';
                    }, 1000);
                }
            } catch (err) {
                let errorMsg = err.message;
                if (errorMsg.includes('Invalid login credentials')) {
                    errorMsg = 'Invalid email or password';
                } else if (errorMsg.includes('Email not confirmed')) {
                    errorMsg = 'Please confirm your email first';
                }
                showLoginError(errorMsg);
            }
        });
    }

    function showLoginError(message) {
        if (loginError) {
            loginError.textContent = message;
            loginError.classList.remove('hidden');
            setTimeout(() => {
                loginError.classList.add('hidden');
            }, 3000);
        }
    }

    // ========== 3 OPTIONS ==========
    
    // Option 1: Free Trial
    const freeTrialBtn = document.getElementById('freeTrialBtn');
    if (freeTrialBtn) {
        freeTrialBtn.onclick = () => {
            window.location.href = '../../Registration/HTML/free-trial.html';
        };
    }

    // Option 2: Existing License
    const existingLicenseBtn = document.getElementById('existingLicenseBtn');
    if (existingLicenseBtn) {
        existingLicenseBtn.onclick = () => {
            window.location.href = '../../Registration/HTML/license-activation.html';
        };
    }

    // Option 3: Purchase New License
    const purchaseLicenseBtn = document.getElementById('purchaseLicenseBtn');
    if (purchaseLicenseBtn) {
        purchaseLicenseBtn.onclick = () => {
            window.location.href = '../../Registration/HTML/purchase-license.html';
        };
    }

    // Card click also works
    const freeTrialOption = document.getElementById('freeTrialOption');
    if (freeTrialOption) {
        freeTrialOption.addEventListener('click', () => {
            window.location.href = '../../Registration/HTML/free-trial.html';
        });
    }
    
    const existingLicenseOption = document.getElementById('existingLicenseOption');
    if (existingLicenseOption) {
        existingLicenseOption.addEventListener('click', () => {
            window.location.href = '../../Registration/HTML/license-activation.html';
        });
    }
    
    const purchaseLicenseOption = document.getElementById('purchaseLicenseOption');
    if (purchaseLicenseOption) {
        purchaseLicenseOption.addEventListener('click', () => {
            window.location.href = '../../Registration/HTML/purchase-license.html';
        });
    }
});