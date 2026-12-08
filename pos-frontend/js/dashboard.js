async function loadDashboard() {
    document.getElementById('pageTitle').innerText = 'Dashboard';
    
    const container = document.getElementById('pageContent');
    let statsHtml = '';
    
    const isAdmin = currentUser.level === 'admin';
    
    if (isAdmin) {
        statsHtml = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Total Produk</h3>
                        <p id="totalProduk">0</p>
                    </div>
                    <i class="fas fa-boxes fa-2x" style="color:#2d6a4f;"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Transaksi Hari Ini</h3>
                        <p id="totalTransaksi">0</p>
                    </div>
                    <i class="fas fa-receipt fa-2x" style="color:#e07c4c;"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Pendapatan Hari Ini</h3>
                        <p id="totalPendapatan">Rp 0</p>
                    </div>
                    <i class="fas fa-money-bill-wave fa-2x" style="color:#2a9d8f;"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Pengeluaran Hari Ini</h3>
                        <p id="totalPengeluaran">Rp 0</p>
                    </div>
                    <i class="fas fa-arrow-up fa-2x" style="color:#dc2626;"></i>
                </div>
            </div>
        `;
    } else {
        statsHtml = `
            <div class="stats-grid" style="grid-template-columns: repeat(3, 1fr);">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Total Produk</h3>
                        <p id="totalProduk">0</p>
                    </div>
                    <i class="fas fa-boxes fa-2x" style="color:#2d6a4f;"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Transaksi Hari Ini</h3>
                        <p id="totalTransaksi">0</p>
                    </div>
                    <i class="fas fa-receipt fa-2x" style="color:#e07c4c;"></i>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Pendapatan Hari Ini</h3>
                        <p id="totalPendapatan">Rp 0</p>
                    </div>
                    <i class="fas fa-money-bill-wave fa-2x" style="color:#2a9d8f;"></i>
                </div>
            </div>
        `;
    }
    
    container.innerHTML = `
        ${statsHtml}
        
        <div class="welcome-card">
            <i class="fas fa-leaf"></i>
            <h4>Selamat Datang, ${currentUser.name}!</h4>
            <p>Selamat datang di Anugrah Hijau Florist & Nursery. <br> Sistem Point of Sale Tanaman Hias - Laporan mudah, transaksi cepat.</p>
        </div>
    `;
    
    try {
        const data = await apiFetch('/dashboard');
        
        document.getElementById('totalProduk').innerText = data.total_produk || 0;
        document.getElementById('totalTransaksi').innerText = data.transaksi_hari_ini || 0;
        document.getElementById('totalPendapatan').innerText = `Rp ${(data.pendapatan_hari_ini || 0).toLocaleString('id-ID')}`;
        
        if (isAdmin && document.getElementById('totalPengeluaran')) {
            document.getElementById('totalPengeluaran').innerText = `Rp ${(data.pengeluaran_hari_ini || 0).toLocaleString('id-ID')}`;
        }
        
    } catch (error) {
        console.error(error);
    }
}