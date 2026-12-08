
// ========== LOAD HALAMAN PEMBELIAN ==========
async function loadPembelian() {
    if (currentUser.level !== 'admin') {
        alert('Akses ditolak! Hanya admin.');
        loadDashboard();
        return;
    }

    document.getElementById('pageTitle').innerText = 'Pembelian';

    const container = document.getElementById('pageContent');

    container.innerHTML = `
        <div class="transaksi-wrapper" style="margin-bottom:30px;">
            <div class="produk-list">
                <h3><i class="fas fa-leaf"></i> Daftar Produk</h3>

                <div style="display:flex; gap:10px; margin-bottom:15px; flex-wrap:wrap;">
                    <input
                        type="text"
                        id="searchProdukBeli"
                        class="search-produk"
                        placeholder="🔍 Cari produk..."
                        oninput="cariProdukPembelian()"
                        style="flex:2; min-width:150px;"
                    >

                    <select
                        id="filterKategoriBeli"
                        class="search-produk"
                        onchange="filterByKategoriBeli()"
                        style="flex:1; min-width:120px;"
                    >
                        <option value="">Semua Kategori</option>
                    </select>
                </div>

                <div id="produkGridBeli" class="produk-grid"></div>
            </div>

            <div class="cart-area">
                <h3><i class="fas fa-shopping-basket"></i> Keranjang Pembelian</h3>

                <div style="margin-bottom:10px;">
                    <label style="font-size:0.8rem; font-weight:500;">
                        Pilih Supplier:
                    </label>

                    <select id="supplierSelect" class="search-produk" style="margin-top:5px;">
                        <option value="">Pilih Supplier</option>
                    </select>
                </div>

                <div class="cart-table-container">
                    <table class="cart-table">
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th>Qty</th>
                                <th>Subtotal</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody id="cartBodyBeli"></tbody>
                    </table>
                </div>

                <div class="total-bayar">
                    <span>Total: Rp <span id="cartTotalBeli">0</span></span>
                </div>

                <button class="btn-proses" onclick="prosesPembelian()">
                    <i class="fas fa-check-circle"></i>
                    Proses Pembelian
                </button>
            </div>
        </div>

        <div style="margin-top:30px;">
            <h3 style="margin-bottom:25px; padding-bottom:10px; border-bottom:2px solid #e9ecef;">
                <i class="fas fa-truck"></i> Riwayat Pembelian
            </h3>

            <div class="laporan-table">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Tanggal</th>
                            <th>Supplier</th>
                            <th>Total Item</th>
                            <th>Total Harga</th>
                            <th>Detail</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="pembelianTableBody"></tbody>
                </table>
            </div>
        </div>

        <div
            id="detailPembelianModal"
            style="display:none; position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.5); z-index:1001; align-items:center; justify-content:center;"
        >
            <div style="background:white; border-radius:20px; width:90%; max-width:500px; padding:24px; max-height:85vh; overflow-y:auto;">
                <h3 style="margin-bottom:20px; color:#1e3a2f;">
                    📋 Detail Pembelian
                </h3>

                <div id="detailPembelianContent"></div>

                <button
                    onclick="closeDetailPembelian()"
                    style="width:100%; padding:10px; background:#2d6a4f; color:white; border:none; border-radius:12px; cursor:pointer; margin-top:15px;"
                >
                    Tutup
                </button>
            </div>
        </div>
    `;

    await loadSupplierOptions();
    await loadKategoriOptionsBeli();
    await loadProdukPembelian();
    renderCartBeli();
    await loadPembelianTable();
}

// ========== HELPER ESCAPE HTML ==========
function escapePembelianHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return entities[char];
    });
}

// ========== LOAD KATEGORI ==========
async function loadKategoriOptionsBeli() {
    try {
        const kategori = await apiFetch('/kategori');

        const select = document.getElementById('filterKategoriBeli');

        if (!select) return;

        select.innerHTML = '<option value="">Semua Kategori</option>';

        (Array.isArray(kategori) ? kategori : []).forEach(k => {
            select.innerHTML += `
                <option value="${k.id_kategori}">
                    ${escapePembelianHTML(k.nama_kategori)}
                </option>
            `;
        });

    } catch (error) {
        console.error('Gagal memuat kategori:', error);
    }
}

// ========== FILTER KATEGORI ==========
async function filterByKategoriBeli() {
    await loadProdukPembelian();
}

// ========== RENDER PRODUK ==========
function renderProdukGridBeli(produk) {
    const grid = document.getElementById('produkGridBeli');

    if (!grid) return;

    grid.innerHTML = '';

    if (!produk || produk.length === 0) {
        grid.innerHTML = `
            <p style="text-align:center; color:#6c757d; padding:40px;">
                🌿 Tidak ada produk
            </p>
        `;
        return;
    }

    produk.forEach(p => {
        const card = document.createElement('div');
        card.className = 'produk-card';

        const nama = String(p.nama_produk || 'Produk');
        const harga = Number(p.harga_beli) || 0;
        const id = Number(p.id_produk);

        card.innerHTML = `
            <i class="fas fa-seedling"
               style="font-size:28px; color:#2d6a4f;"></i>

            <h4>${escapePembelianHTML(nama.substring(0, 20))}</h4>

            <div class="harga">
                Rp ${harga.toLocaleString('id-ID')}
            </div>

            <button
                class="btn-add"
                onclick="tambahKeKeranjangBeli(${id})"
            >
                + Tambah
            </button>
        `;

        grid.appendChild(card);
    });
}

// ========== LOAD SUPPLIER ==========
async function loadSupplierOptions() {
    try {
        const suppliers = await apiFetch('/supplier');

        const select = document.getElementById('supplierSelect');

        if (!select) return;

        select.innerHTML = '<option value="">Pilih Supplier</option>';

        (Array.isArray(suppliers) ? suppliers : []).forEach(s => {
            select.innerHTML += `
                <option value="${s.id_supplier}">
                    ${escapePembelianHTML(s.nama)}
                </option>
            `;
        });

    } catch (error) {
        console.error('Gagal memuat supplier:', error);
    }
}

// ========== LOAD PRODUK ==========
let cartBeli = [];

async function loadProdukPembelian() {
    try {
        const data = await apiFetch('/produk');

        const search = (
            document.getElementById('searchProdukBeli')?.value || ''
        ).trim().toLowerCase();

        const kategori = (
            document.getElementById('filterKategoriBeli')?.value || ''
        );

        let produk = Array.isArray(data) ? data : [];

        if (search) {
            produk = produk.filter(p =>
                String(p.nama_produk || '')
                    .toLowerCase()
                    .includes(search)
            );
        }

        if (kategori) {
            produk = produk.filter(p =>
                String(p.id_kategori) === String(kategori)
            );
        }

        renderProdukGridBeli(produk);

    } catch (error) {
        console.error('Gagal memuat produk:', error);

        const grid = document.getElementById('produkGridBeli');

        if (grid) {
            grid.innerHTML = `
                <p style="text-align:center; color:#dc2626; padding:30px;">
                    Gagal memuat produk.
                </p>
            `;
        }
    }
}

// ========== PENCARIAN PRODUK ==========
function cariProdukPembelian() {
    loadProdukPembelian();
}

// ========== TAMBAH KE KERANJANG ==========
async function tambahKeKeranjangBeli(id) {
    try {
        const produkList = await apiFetch('/produk');

        const produk = Array.isArray(produkList)
            ? produkList.find(p => Number(p.id_produk) === Number(id))
            : null;

        if (!produk) {
            alert('Produk tidak ditemukan!');
            return;
        }

        const nama = produk.nama_produk || 'Produk';
        const harga = Number(produk.harga_beli) || 0;

        const exist = cartBeli.find(
            item => item.id === Number(id)
        );

        if (exist) {
            exist.qty++;
        } else {
            cartBeli.push({
                id: Number(id),
                nama,
                harga,
                qty: 1
            });
        }

        renderCartBeli();

    } catch (error) {
        console.error(error);
        alert('Gagal menambahkan produk.');
    }
}

// ========== UBAH QTY ==========
function ubahQtyBeli(id, delta) {
    const item = cartBeli.find(
        i => i.id === Number(id)
    );

    if (!item) return;

    item.qty += delta;

    if (item.qty <= 0) {
        cartBeli = cartBeli.filter(
            i => i.id !== Number(id)
        );
    }

    renderCartBeli();
}

// ========== HAPUS KERANJANG ==========
function hapusCartBeli(id) {
    cartBeli = cartBeli.filter(
        i => i.id !== Number(id)
    );

    renderCartBeli();
}

// ========== RENDER KERANJANG ==========
function renderCartBeli() {
    const tbody = document.getElementById('cartBodyBeli');

    if (!tbody) return;

    tbody.innerHTML = '';

    let total = 0;

    if (cartBeli.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4"
                    style="text-align:center; padding:20px; color:#6c757d;">
                    Keranjang pembelian kosong
                </td>
            </tr>
        `;
    }

    cartBeli.forEach(item => {
        const subtotal = item.harga * item.qty;

        total += subtotal;

        tbody.innerHTML += `
            <tr>
                <td class="product-name">
                    ${escapePembelianHTML(item.nama.substring(0, 15))}
                </td>

                <td>
                    <div class="qty-control">
                        <button class="qty-btn"
                            onclick="ubahQtyBeli(${item.id}, -1)">-</button>

                        <span class="qty-value">${item.qty}</span>

                        <button class="qty-btn"
                            onclick="ubahQtyBeli(${item.id}, 1)">+</button>
                    </div>
                </td>

                <td>
                    Rp ${subtotal.toLocaleString('id-ID')}
                </td>

                <td>
                    <button class="delete-btn"
                        onclick="hapusCartBeli(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById('cartTotalBeli').innerText =
        total.toLocaleString('id-ID');
}

// ========== PROSES PEMBELIAN ==========
async function prosesPembelian() {
    if (currentUser.level !== 'admin') {
        alert('Akses ditolak! Hanya admin.');
        return;
    }

    const supplierSelect = document.getElementById('supplierSelect');
    const id_supplier = Number(supplierSelect?.value);

    if (!id_supplier) {
        alert('Pilih supplier terlebih dahulu!');
        return;
    }

    if (cartBeli.length === 0) {
        alert('Keranjang kosong!');
        return;
    }

    const suppliers = await apiFetch('/supplier');

    const supplierAda = Array.isArray(suppliers) &&
        suppliers.some(s => Number(s.id_supplier) === id_supplier);

    if (!supplierAda) {
        alert('Supplier tidak ditemukan!');
        return;
    }

    const items = cartBeli.map(item => ({
        id_produk: item.id,
        jumlah: item.qty,
        subtotal: item.harga * item.qty
    }));

    const total_harga = items.reduce(
        (sum, item) => sum + item.subtotal,
        0
    );

    try {
        const result = await apiFetch('/pembelian', {
            method: 'POST',
            body: JSON.stringify({
                id_supplier,
                items,
                total_harga
            })
        });

        if (result && result.success) {
            alert(
                result.message ||
                'Pembelian berhasil disimpan!'
            );

            cartBeli = [];

            renderCartBeli();

            await loadProdukPembelian();
            await loadPembelianTable();

        } else {
            alert(
                '❌ Gagal: ' +
                (result?.message || 'Pembelian tidak berhasil.')
            );
        }

    } catch (error) {
        console.error('Error proses pembelian:', error);
        alert('Gagal memproses pembelian: ' + error.message);
    }
}

// ========== LOAD RIWAYAT PEMBELIAN ==========
async function loadPembelianTable() {
    try {
        const data = await apiFetch('/pembelian');

        const tbody = document.getElementById('pembelianTableBody');

        if (!tbody) return;

        tbody.innerHTML = '';

        const pembelian = Array.isArray(data) ? data : [];

        if (pembelian.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center; padding:20px;">
                        Belum ada pembelian
                    </td>
                </tr>
            `;
            return;
        }

        pembelian.forEach(p => {
            const tanggalValue = p.tanggal || p.created_at;
            const tanggalObj = new Date(tanggalValue);

            const tanggal = isNaN(tanggalObj.getTime())
                ? '-'
                : tanggalObj.toLocaleDateString('id-ID');

            const jam = isNaN(tanggalObj.getTime())
                ? ''
                : tanggalObj.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit'
                });

            tbody.innerHTML += `
                <tr>
                    <td>${p.id_pembelian}</td>
                    <td>${tanggal} ${jam}</td>
                    <td>${escapePembelianHTML(p.nama_supplier || '-')}</td>
                    <td>${Number(p.total_item) || 0}</td>
                    <td>
                        Rp ${(Number(p.total_harga) || 0).toLocaleString('id-ID')}
                    </td>
                    <td>
                        <button class="btn-detail"
                            onclick="lihatDetailPembelian(${Number(p.id_pembelian)})">
                            <i class="fas fa-eye"></i> Detail
                        </button>
                    </td>
                    <td>
                        <button class="btn-hapus"
                            onclick="hapusPembelian(${Number(p.id_pembelian)})">
                            <i class="fas fa-trash"></i> Hapus
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        console.error('Gagal memuat riwayat pembelian:', error);
    }
}

// ========== DETAIL PEMBELIAN ==========
async function lihatDetailPembelian(id) {
    try {
        const data = await apiFetch(`/pembelian/${id}`);

        if (!data) {
            alert('Data pembelian tidak ditemukan!');
            return;
        }

        const content = document.getElementById('detailPembelianContent');

        if (!content) return;

        const tanggalObj = new Date(
            data.created_at || data.tanggal
        );

        const tanggal = isNaN(tanggalObj.getTime())
            ? '-'
            : tanggalObj.toLocaleString('id-ID');

        let detailItems = '';

        if (Array.isArray(data.detail) && data.detail.length > 0) {
            data.detail.forEach(item => {
                detailItems += `
                    <div style="display:flex; justify-content:space-between; gap:10px; padding:6px 0; border-bottom:1px solid #f0e2d4;">
                        <span>${escapePembelianHTML(item.nama_produk)}</span>
                        <span>x${Number(item.jumlah) || 0}</span>
                        <span>
                            Rp ${(Number(item.subtotal) || 0).toLocaleString('id-ID')}
                        </span>
                    </div>
                `;
            });
        } else {
            detailItems = '<p>Tidak ada detail produk.</p>';
        }

        content.innerHTML = `
            <div style="margin-bottom:15px;">
                <p><strong>ID:</strong> ${data.id_pembelian}</p>
                <p><strong>Tanggal:</strong> ${tanggal}</p>
                <p><strong>Supplier:</strong> ${escapePembelianHTML(data.nama_supplier || '-')}</p>
                <p><strong>Total Item:</strong> ${Number(data.total_item) || 0}</p>
                <p>
                    <strong>Total Harga:</strong>
                    Rp ${(Number(data.total_harga) || 0).toLocaleString('id-ID')}
                </p>
            </div>

            <div style="border-top:1px solid #dee2e6; padding-top:10px;">
                <p><strong>Detail Produk:</strong></p>
                ${detailItems}
            </div>
        `;

        document.getElementById('detailPembelianModal').style.display = 'flex';

    } catch (error) {
        console.error(error);
        alert('Gagal mengambil detail pembelian: ' + error.message);
    }
}

// ========== TUTUP MODAL ==========
function closeDetailPembelian() {
    const modal = document.getElementById('detailPembelianModal');

    if (modal) {
        modal.style.display = 'none';
    }
}

// ========== HAPUS PEMBELIAN ==========
async function hapusPembelian(id) {
    if (currentUser.level !== 'admin') {
        alert('Akses ditolak! Hanya admin.');
        return;
    }

    if (!confirm(
        'Yakin ingin menghapus pembelian ini? Stok persediaan juga perlu disesuaikan.'
    )) {
        return;
    }

    try {
        const result = await apiFetch(`/pembelian/${id}`, {
            method: 'DELETE'
        });

        if (result && result.success) {
            alert(
                result.message ||
                'Pembelian berhasil dihapus!'
            );

            await loadPembelianTable();
            await loadProdukPembelian();

        } else {
            alert(
                '❌ Gagal: ' +
                (result?.message || 'Pembelian tidak berhasil dihapus.')
            );
        }

    } catch (error) {
        console.error('Error menghapus pembelian:', error);
        alert('Gagal menghapus pembelian: ' + error.message);
    }
}
