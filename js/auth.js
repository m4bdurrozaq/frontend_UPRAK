const API_BASE_URL = 'http://localhost:8080'; // Sesuaikan dengan URL backend

// Immediate check for dashboard pages
if (window.location.pathname.includes('dashboard.html') || window.location.href.includes('dashboard.html')) {
    console.log('🚨 IMMEDIATE DASHBOARD DETECTION - Checking auth...');
    checkAuth();
}

// Check authentication status - dipanggil saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded, current path:', window.location.pathname);
    if (window.location.pathname.includes('dashboard.html') || window.location.href.includes('dashboard.html')) {
        console.log('Dashboard page detected, checking auth immediately...');
        checkAuth();
    }
});

// Also check on window load as backup
window.addEventListener('load', function() {
    console.log('Window loaded, checking if dashboard...');
    if (window.location.pathname.includes('dashboard.html') || window.location.href.includes('dashboard.html')) {
        console.log('Dashboard confirmed on window load, double-checking auth...');
        checkAuth();
    }
});

// Fungsi untuk memeriksa autentikasi
async function checkAuth() {
    console.log('=== CHECK AUTH STARTED ===');

    try {
        // First check localStorage
        const isLoggedIn = localStorage.getItem('is_logged_in');
        const userData = localStorage.getItem('user_data');

        console.log('localStorage check:', { isLoggedIn, userData });

        if (!isLoggedIn || !userData) {
            console.log('❌ No login data in localStorage - REDIRECTING TO LOGIN');
            alert('Anda harus login terlebih dahulu!');
            window.location.replace('index.html');
            return;
        }

        console.log('✅ localStorage OK, verifying with backend...');

        // Then verify with backend
        const response = await fetch(`${API_BASE_URL}/auth/check`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        console.log('Backend response status:', response.status);

        if (!response.ok) {
            console.log('❌ Auth check failed - clearing localStorage and REDIRECTING TO LOGIN');
            localStorage.clear();
            alert('Session expired, silakan login kembali!');
            window.location.replace('index.html');
            return;
        }

        const data = await response.json();
        console.log('Auth check response data:', data);

        if (data.status !== 'success') {
            console.log('❌ Authentication failed - clearing localStorage and REDIRECTING TO LOGIN');
            localStorage.clear();
            alert('Autentikasi gagal, silakan login kembali!');
            window.location.replace('index.html');
            return;
        }

        // Jika berhasil, update username
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay && data.user && data.user.username) {
            usernameDisplay.textContent = data.user.username;
            console.log('✅ Username updated to:', data.user.username);
        }

        console.log('✅ Authentication successful - ACCESS GRANTED');

    } catch (error) {
        console.error('❌ Auth check error:', error);
        console.log('Error occurred - clearing localStorage and REDIRECTING TO LOGIN');
        localStorage.clear();
        alert('Terjadi kesalahan, silakan login kembali!');
        window.location.replace('index.html');
    }

    console.log('=== CHECK AUTH COMPLETED ===');
}

// Login function
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
                credentials: 'include'
            });

            const data = await response.json();

            const messageDiv = document.getElementById('message');
            if (data.status === 'success') {
                // Store login status in localStorage
                localStorage.setItem('is_logged_in', 'true');
                localStorage.setItem('user_data', JSON.stringify(data.user));

                messageDiv.innerHTML = '<div class="message success">Login berhasil! Mengalihkan...</div>';
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                messageDiv.innerHTML = `<div class="message error">${data.message}</div>`;
            }
        } catch (error) {
            console.error('Login error:', error);
            document.getElementById('message').innerHTML = '<div class="message error">Terjadi kesalahan saat login</div>';
        }
    });
}

// Register function
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
                credentials: 'include'
            });

            const data = await response.json();

            const messageDiv = document.getElementById('message');

            if (data.status === 'success') {
                messageDiv.innerHTML = '<div class="message success">Register berhasil! Silakan login.</div>';
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1200);
            } else {
                messageDiv.innerHTML = `<div class="message error">${data.message}</div>`;
            }
        } catch (error) {
            console.error('Register error:', error);
            messageDiv.innerHTML = '<div class="message error">Terjadi kesalahan saat register.</div>';
        }
    });
}


// Fungsi logout yang dipanggil dari onclick di HTML
function handleLogout() {
    console.log('Logout button clicked!');

    // Clear localStorage immediately
    localStorage.clear();

    // Kirim request logout ke backend
    fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
    })
    .then(response => response.json())
    .then(data => {
        console.log('Logout response:', data);
    })
    .catch(error => {
        console.log('Logout error:', error);
    })
    .finally(() => {
        // Selalu redirect ke login, tidak peduli berhasil atau gagal
        window.location.href = 'index.html';
    });
}