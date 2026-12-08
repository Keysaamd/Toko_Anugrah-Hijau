
const DEMO_TOKEN = 'anugrah-florist-demo-token';

const DEMO_ACCOUNTS = [
    {
        email: 'admin@anugrahflorist.com',
        password: 'admin123',
        user: {
            id: 1,
            name: 'Administrator',
            email: 'admin@anugrahflorist.com',
            level: 'admin'
        }
    },
    {
        email: 'kasir@anugrahflorist.com',
        password: 'kasir123',
        user: {
            id: 2,
            name: 'Kasir',
            email: 'kasir@anugrahflorist.com',
            level: 'kasir'
        }
    }
];

// Mengatur sidebar berdasarkan role
function setupUserMenu(user) {
    const isAdmin = user.level === 'admin';
    const isKasir = user.level === 'kasir';

    const menuSettings = {
        navDashboard: true,
        navTransaksi: true,
        navPembelian: isAdmin,
        navLaporanTransaksi: isKasir,
        navLaporan: isAdmin,
        navProduk: isAdmin,
        navKategori: isAdmin
    };

    Object.entries(menuSettings).forEach(([id, visible]) => {
        const element = document.getElementById(id);

        if (element) {
            element.style.display = visible ? 'flex' : 'none';
        }
    });

    document.getElementById('userName').textContent =
        isAdmin ? 'Administrator' : 'Kasir';
}

// Menampilkan aplikasi
async function showApplication(user) {
    currentUser = user;

    setupUserMenu(user);

    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';

    await loadPage('dashboard');
}

// Login
async function login() {
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('loginError');

    if (!email || !password) {
        errorElement.textContent = 'Email dan password harus diisi!';
        return;
    }

    const account = DEMO_ACCOUNTS.find(item =>
        item.email === email && item.password === password
    );

    if (!account) {
        errorElement.textContent = 'Email atau password salah!';
        return;
    }

    const user = { ...account.user };

    localStorage.setItem('token', DEMO_TOKEN);
    localStorage.setItem('currentUser', JSON.stringify(user));

    if (typeof authToken !== 'undefined') {
        authToken = DEMO_TOKEN;
    }

    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    errorElement.textContent = '';

    await showApplication(user);
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');

    currentUser = null;

    if (typeof authToken !== 'undefined') {
        authToken = null;
    }

    if (typeof cart !== 'undefined') {
        cart = [];
    }

    if (typeof cartBeli !== 'undefined') {
        cartBeli = [];
    }

    document.getElementById('appContainer').style.display = 'none';
    document.getElementById('loginPage').style.display = 'flex';

    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    document.getElementById('loginError').textContent = '';

    if (typeof closeSidebar === 'function') {
        closeSidebar();
    }
}

// Sidebar
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');

    if (sidebar) {
        sidebar.classList.remove('active');
    }
}

// Navigasi dan pembatasan akses
async function loadPage(page) {
    if (!currentUser) return;

    const role = currentUser.level;

    const adminPages = [
        'pembelian',
        'laporan',
        'produk',
        'kategori'
    ];

    if (role === 'kasir' && adminPages.includes(page)) {
        alert('Halaman ini hanya dapat diakses oleh Admin.');
        await loadPage('dashboard');
        return;
    }

    if (role === 'admin' && page === 'laporan-transaksi') {
        alert('Halaman ini khusus untuk Kasir.');
        await loadPage('dashboard');
        return;
    }

    switch (page) {
        case 'dashboard':
            await loadDashboard();
            break;

        case 'transaksi':
            await loadTransaksi();
            break;

        case 'pembelian':
            await loadPembelian();
            break;

        case 'laporan':
            await loadLaporan();
            break;

        case 'laporan-transaksi':
            await loadLaporanTransaksi();
            break;

        case 'produk':
            await loadProduk();
            break;

        case 'kategori':
            await loadKategori();
            break;

        default:
            console.warn('Halaman tidak ditemukan:', page);
            return;
    }

    closeSidebar();
}

// Pulihkan sesi ketika halaman di-refresh
document.addEventListener('DOMContentLoaded', async function () {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('currentUser');

    if (token === DEMO_TOKEN && savedUser) {
        try {
            const user = JSON.parse(savedUser);

            if (user.level === 'admin' || user.level === 'kasir') {
                if (typeof authToken !== 'undefined') {
                    authToken = DEMO_TOKEN;
                }

                await showApplication(user);
                return;
            }
        } catch (error) {
            console.error('Gagal memulihkan sesi:', error);
        }
    }

    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');

    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
});
