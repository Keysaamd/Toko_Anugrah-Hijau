
 // ==========================================
 // AUTHENTICATION DEMO - ANUGRAH FLORIST
 // MODE FRONTEND TANPA BACKEND
 // ==========================================

const DEMO_TOKEN = 'anugrah-florist-demo-token';

// ==========================================
// PENGATURAN MENU BERDASARKAN LEVEL USER
// ==========================================

function setupUserMenu(user) {
    const userName = document.getElementById('userName');

    if (userName) {
        userName.innerText = user.name || 'Pengguna';
    }

    const menuAdmin = [
        'navProduk',
        'navKategori',
        'navPembelian'
    ];

    const menuSemua = [
        'navDashboard',
        'navTransaksi',
        'navLaporan'
    ];

    // Menu yang tersedia untuk semua pengguna
    menuSemua.forEach(id => {
        const menu = document.getElementById(id);
        if (menu) menu.style.display = 'flex';
    });

    if (user.level === 'admin') {
        // Admin dapat mengakses seluruh menu
        menuAdmin.forEach(id => {
            const menu = document.getElementById(id);
            if (menu) menu.style.display = 'flex';
        });

        // Admin menggunakan laporan keuangan
        const laporanTransaksi =
            document.getElementById('navLaporanTransaksi');

        if (laporanTransaksi) {
            laporanTransaksi.style.display = 'none';
        }

    } else {
        // Kasir tidak boleh melihat menu admin
        menuAdmin.forEach(id => {
            const menu = document.getElementById(id);
            if (menu) menu.style.display = 'none';
        });

        // Kasir menggunakan laporan pendapatan
        const laporanTransaksi =
            document.getElementById('navLaporanTransaksi');

        if (laporanTransaksi) {
            laporanTransaksi.style.display = 'none';
        }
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

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    errorElement.innerText = '';

    if (!email || !password) {
        errorElement.innerText = 'Email dan password wajib diisi!';
        return;
    }

    // ======================================
    // AKUN DEMO
    // Ganti sesuai kebutuhan demonstrasi
    // ======================================

    let user;

    if (email === 'admin@gmail.com' && password === 'admin123') {
        user = {
            id: 1,
            name: 'Administrator',
            email: email,
            level: 'admin'
        };

    } else if (email === 'kasir@gmail.com' && password === 'kasir123') {
        user = {
            id: 2,
            name: 'Kasir',
            email: email,
            level: 'kasir'
        };

    } else {
        errorElement.innerText =
            'Email atau password tidak sesuai dengan akun demo!';

        return;
    }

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

    // Kosongkan menu admin dan kasir
    const menuIds = [
        'navDashboard',
        'navTransaksi',
        'navPembelian',
        'navLaporan',
        'navLaporanTransaksi',
        'navProduk',
        'navKategori'
    ];

    menuIds.forEach(id => {
        const menu = document.getElementById(id);
        if (menu) menu.style.display = 'none';
    });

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

    // Pastikan pengguna sudah login
    if (!currentUser || !currentUser.level) {
        logout();
        return;
    }

    const level = currentUser.level;

    // Halaman khusus admin
    const halamanAdmin = [
        'pembelian',
        'produk',
        'kategori'
    ];

    // Blokir kasir membuka halaman admin
    if (level !== 'admin' && halamanAdmin.includes(page)) {
        alert('Akses ditolak! Halaman ini hanya dapat diakses admin.');
        await loadPage('dashboard');
        return;
    }

    // Hilangkan status aktif dari semua menu
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.classList.remove('active');
    });

    try {
        switch (page) {

            case 'dashboard':
                document.getElementById('navDashboard')?.classList.add('active');
                await loadDashboard();
                break;


            case 'transaksi':
                document.getElementById('navTransaksi')?.classList.add('active');
                document.getElementById('pageTitle').innerText = 'Penjualan';
                await loadTransaksi();
                break;


            case 'pembelian':
                document.getElementById('navPembelian')?.classList.add('active');
                document.getElementById('pageTitle').innerText = 'Pembelian';
                await loadPembelian();
                break;


            case 'laporan':
                document.getElementById('navLaporan')?.classList.add('active');
                document.getElementById('pageTitle').innerText = 'Laporan Pendapatan';
                await loadLaporan();
                break;


            case 'laporan-transaksi':
                // Menu laporan transaksi lama tidak digunakan
                // oleh kasir maupun admin dalam pengaturan ini.
                alert('Menu laporan ini tidak tersedia.');
                await loadPage('dashboard');
                return;


            case 'produk':
                document.getElementById('navProduk')?.classList.add('active');
                document.getElementById('pageTitle').innerText = 'Kelola Produk';
                await loadProduk();
                break;


            case 'kategori':
                document.getElementById('navKategori')?.classList.add('active');
                document.getElementById('pageTitle').innerText = 'Kelola Kategori';
                await loadKategori();
                break;


            default:
                console.warn('Halaman tidak ditemukan:', page);
                await loadDashboard();
                break;
        }

    } catch (error) {
        console.error('Gagal membuka halaman:', page, error);
    }

    closeSidebar();
}


// ==========================================
// CEK SESI SAAT HALAMAN DIBUKA
// ==========================================

document.addEventListener('DOMContentLoaded', async function () {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken === DEMO_TOKEN && savedUser) {
        try {
            const user = JSON.parse(savedUser);

            if (
                user &&
                (user.level === 'admin' || user.level === 'kasir')
            ) {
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

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
});
