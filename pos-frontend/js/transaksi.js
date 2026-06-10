let cart = [];

async function loadTransaksi() {
    document.getElementById('pageTitle').innerText = 'Transaksi Penjualan';
    
    const container = document.getElementById('pageContent');
    container.innerHTML = `
        <div class="transaksi-wrapper">
            <div class="produk-list">
                <h3><i class="fas fa-leaf"></i> Daftar Tanaman</h3>
                <input type="text" id="searchProduk" class="search-produk" placeholder="🔍 Cari tanaman..." onkeyup="searchProduk()">
                <div id="produkGrid" class="produk-grid"></div>
            </div>
            <div class="cart-area">
                <h3><i class="fas fa-shopping-basket"></i> Keranjang</h3>
                <div class="cart-table-container">
                    <table class="cart-table">
                        <thead><tr><th>Produk</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead>
                        <tbody id="cartBody"></tbody>
                    </table>
                </div>
                <div class="total-bayar"><span>Total: Rp <span id="cartTotal">0</span></span></div>
                <div class="payment-section">
                    <label>💵 Jumlah Bayar</label>
                    <input type="number" id="bayarInput" placeholder="Nominal pembayaran" oninput="hitungKembalian()">
                    <div id="kembalianInfo" class="kembalian-info"></div>
                    <button class="btn-proses" onclick="prosesTransaksi()"><i class="fas fa-check-circle"></i> Proses Transaksi</button>
                </div>
            </div>
        </div>
    `;
    
    await loadProdukList();
    renderCart();
}

async function loadProdukList(search = '') {
    try {
        const data = await apiFetch('/produk');
        let produk = data;
        if (search) {
            produk = produk.filter(p => p.nama_produk.toLowerCase().includes(search.toLowerCase()));
        }
        
        const grid = document.getElementById('produkGrid');
        grid.innerHTML = '';
        
        produk.forEach(p => {
            const card = document.createElement('div');
            card.className = 'produk-card';
            card.innerHTML = `
                <i class="fas fa-seedling" style="font-size:28px; color:#2d6a4f;"></i>
                <h4>${p.nama_produk.substring(0, 20)}</h4>
                <div class="harga">Rp ${p.harga_jual.toLocaleString('id-ID')}</div>
                <button class="btn-add" onclick="tambahKeCart(${p.id_produk}, '${p.nama_produk}', ${p.harga_jual})">+ Tambah</button>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error(error);
    }
}

function searchProduk() {
    const search = document.getElementById('searchProduk').value;
    loadProdukList(search);
}

function tambahKeCart(id, nama, harga) {
    const exist = cart.find(item => item.id === id);
    if (exist) {
        exist.qty++;
    } else {
        cart.push({ id, nama, harga, qty: 1 });
    }
    renderCart();
}

function ubahQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        renderCart();
    }
}

function hapusDariCart(id) {
    cart = cart.filter(i => i.id !== id);
    renderCart();
}

function renderCart() {
    const tbody = document.getElementById('cartBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const subtotal = item.harga * item.qty;
        total += subtotal;
        
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${item.nama.substring(0, 15)}</td>
            <td>
                <div class="qty-control">
                    <button class="qty-btn" onclick="ubahQty(${item.id}, -1)">-</button>
                    <span class="qty-value">${item.qty}</span>
                    <button class="qty-btn" onclick="ubahQty(${item.id}, 1)">+</button>
                </div>
            </td>
            <td>Rp ${subtotal.toLocaleString('id-ID')}</td>
            <td><button class="delete-btn" onclick="hapusDariCart(${item.id})"><i class="fas fa-trash"></i></button></td>
        `;
    });
    
    document.getElementById('cartTotal').innerText = total.toLocaleString('id-ID');
    hitungKembalian();
}

function hitungKembalian() {
    const total = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
    const bayar = parseInt(document.getElementById('bayarInput')?.value) || 0;
    const kembali = bayar - total;
    const info = document.getElementById('kembalianInfo');
    
    if (info) {
        if (kembali >= 0) {
            info.innerHTML = `<div style="color:#166534;">✅ Kembali: Rp ${kembali.toLocaleString('id-ID')}</div>`;
        } else {
            info.innerHTML = `<div style="color:#dc2626;">⚠️ Kurang: Rp ${Math.abs(kembali).toLocaleString('id-ID')}</div>`;
        }
    }
}

async function prosesTransaksi() {
    if (cart.length === 0) {
        alert('Keranjang kosong!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
    const bayar = parseInt(document.getElementById('bayarInput').value);
    
    if (!bayar || bayar < total) {
        alert('Pembayaran kurang!');
        return;
    }
    
    const items = cart.map(item => ({
        id_produk: item.id,
        jumlah: item.qty,
        subtotal: item.harga * item.qty
    }));
    
    try {
        const response = await fetch(`${API_URL}/transaksi`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                items: items,
                total_harga: total,
                bayar: bayar
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`✅ Transaksi berhasil! Kembalian: Rp ${result.kembalian.toLocaleString('id-ID')}`);
            cart = [];
            renderCart();
            document.getElementById('bayarInput').value = '';
            loadProdukList();
        } else {
            alert('Gagal: ' + (result.message || 'Error'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}