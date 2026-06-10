async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            document.getElementById('userName').innerText = currentUser.name;
            
            if (currentUser.level === 'admin') {
                document.getElementById('navProduk').style.display = 'flex';
                document.getElementById('navKategori').style.display = 'flex';
            } else {
                document.getElementById('navProduk').style.display = 'none';
                document.getElementById('navKategori').style.display = 'none';
            }
            
            document.getElementById('loginPage').style.display = 'none';
            document.getElementById('appContainer').style.display = 'block';
            
            // RESET FORM LOGIN (kosongkan input)
            document.getElementById('email').value = '';
            document.getElementById('password').value = '';
            document.getElementById('loginError').innerText = '';
            
            loadPage('dashboard');
        } else {
            document.getElementById('loginError').innerText = data.message || 'Login gagal!';
        }
    } catch (error) {
        document.getElementById('loginError').innerText = 'Error koneksi ke server! Pastikan backend berjalan.';
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    authToken = null;
    currentUser = {};
    
    // TAMPILKAN HALAMAN LOGIN
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
    
    // RESET FORM LOGIN (kosongkan input)
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    document.getElementById('loginError').innerText = '';
    
    // RESET CART
    if (typeof cart !== 'undefined') {
        cart = [];
    }
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('active');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
}

async function loadPage(page) {
    document.querySelectorAll('.sidebar-nav a').forEach(link => link.classList.remove('active'));
    
    switch(page) {
        case 'dashboard':
            document.getElementById('navDashboard').classList.add('active');
            await loadDashboard();
            break;
        case 'transaksi':
            document.getElementById('navTransaksi').classList.add('active');
            await loadTransaksi();
            break;
        case 'laporan':
            document.getElementById('navLaporan').classList.add('active');
            await loadLaporan();
            break;
        case 'produk':
            document.getElementById('navProduk').classList.add('active');
            await loadProduk();
            break;
        case 'kategori':
            document.getElementById('navKategori').classList.add('active');
            await loadKategori();
            break;
    }
    
    closeSidebar();
}

// Cek token saat load
if (authToken && currentUser.name) {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';
    document.getElementById('userName').innerText = currentUser.name;
    
    if (currentUser.level === 'admin') {
        document.getElementById('navProduk').style.display = 'flex';
        document.getElementById('navKategori').style.display = 'flex';
    } else {
        document.getElementById('navProduk').style.display = 'none';
        document.getElementById('navKategori').style.display = 'none';
    }
    
    loadPage('dashboard');
}