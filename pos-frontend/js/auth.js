
// ==========================================
// AUTHENTICATION DEMO - ANUGRAH FLORIST
// Mode frontend tanpa backend
// ==========================================

const DEMO_TOKEN = 'anugrah-florist-demo-token';

// ==========================================
// PENGATURAN TAMPILAN BERDASARKAN LEVEL USER
// ==========================================

function setupUserMenu(user) {
    document.getElementById('userName').innerText =
        user.name || 'Administrator';

    if (user.level === 'admin') {
        document.getElementById('navProduk').style.display = 'flex';
        document.getElementById('navKategori').style.display = 'flex';
        document.getElementById('navPembelian').style.display = 'flex';
        document.getElementById('navLaporan').style.display = 'flex';
        document.getElementById('navLaporanTransaksi').style.display = 'none';
    } else {
        document.getElementById('navProduk').style.display = 'none';
        document.getElementById('navKategori').style.display = 'none';
        document.getElementById('navPembelian').style.display = 'none';
        document.getElementById('navLaporan').style.display = 'none';
        document.getElementById('navLaporanTransaksi').style.display = 'flex';
    }
}

// ==========================================
// TAMPILKAN APLIKASI
// ==========================================

async function showApplication(user) {
    setupUserMenu(user);

    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';

    await loadPage('dashboard');
}

// ==========================================
// LOGIN DEMO TANPA BACKEND
// ==========================================

async function login() {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorElement = document.getElementById('loginError');

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    errorElement.innerText = '';

    if (!email || !password) {
        errorElement.innerText = 'Email dan password wajib diisi!';
        return;
    }

    // Akun demo administrator
    const user = {
        id: 1,
        name: 'Administrator',
        email: email,
        level: 'admin'
    };

    try {
        if (typeof updateAuthToken === 'function') {
            updateAuthToken(DEMO_TOKEN, user);
        } else {
            localStorage.setItem('token', DEMO_TOKEN);
            localStorage.setItem('user', JSON.stringify(user));

            if (typeof authToken !== 'undefined') {
                authToken = DEMO_TOKEN;
            }

            if (typeof currentUser !== 'undefined') {
                currentUser = user;
            }
        }

        emailInput.value = '';
        passwordInput.value = '';

        await showApplication(user);

    } catch (error) {
        console.error('Login demo error:', error);
        errorElement.innerText =
            'Terjadi kesalahan saat membuka aplikasi.';
    }
}

// ==========================================
// LOGOUT
// ==========================================

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    if (typeof authToken !== 'undefined') {
        authToken = null;
    }

    if (typeof currentUser !== 'undefined') {
        currentUser = {};
    }

    // Tampilkan halaman login
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';

    // Kosongkan input login
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    document.getElementById('loginError').innerText = '';

    // Kosongkan keranjang
    if (typeof cart !== 'undefined') {
        cart = [];
    }

    if (typeof cartBeli !== 'undefined') {
        cartBeli = [];
    }

    // Tutup sidebar jika terbuka
    closeSidebar();
}

// ==========================================
// SIDEBAR
// ==========================================

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
}

// ==========================================
// NAVIGASI HALAMAN
// ==========================================

async function loadPage(page) {
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.classList.remove('active');
    });

    try {
        switch (page) {
            case 'dashboard':
                document.getElementById('navDashboard').classList.add('active');
                await loadDashboard();
                break;

            case 'transaksi':
                document.getElementById('navTransaksi').classList.add('active');
                document.getElementById('pageTitle').innerText = 'Penjualan';
                await loadTransaksi();
                break;

            case 'pembelian':
                document.getElementById('navPembelian').classList.add('active');
                document.getElementById('pageTitle').innerText = 'Pembelian';
                await loadPembelian();
                break;

            case 'laporan':
                document.getElementById('navLaporan').classList.add('active');
                document.getElementById('pageTitle').innerText = 'Laporan Keuangan';
                await loadLaporan();
                break;

            case 'laporan-transaksi':
                document.getElementById('navLaporanTransaksi').classList.add('active');
                document.getElementById('pageTitle').innerText = 'Laporan Transaksi';
                await loadLaporanTransaksi();
                break;

            case 'produk':
                document.getElementById('navProduk').classList.add('active');
                document.getElementById('pageTitle').innerText = 'Kelola Produk';
                await loadProduk();
                break;

            case 'kategori':
                document.getElementById('navKategori').classList.add('active');
                document.getElementById('pageTitle').innerText = 'Kelola Kategori';
                await loadKategori();
                break;

            default:
                console.warn('Halaman tidak ditemukan:', page);
                break;
        }

    } catch (error) {
        console.error('Gagal membuka halaman:', page, error);
    }

    closeSidebar();
}

// ==========================================
// CEK SESI DEMO SAAT HALAMAN DIBUKA
// ==========================================

document.addEventListener('DOMContentLoaded', async function () {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
        try {
            const user = JSON.parse(savedUser);

            if (user && user.level) {
                if (typeof authToken !== 'undefined') {
                    authToken = savedToken;
                }

                if (typeof currentUser !== 'undefined') {
                    currentUser = user;
                }

                await showApplication(user);
                return;
            }
        } catch (error) {
            console.error('Sesi demo tidak valid:', error);
        }
    }

    // Jika belum login, tampilkan halaman login
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
});
