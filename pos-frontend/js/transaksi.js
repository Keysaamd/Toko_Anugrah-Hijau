
// ============================================
// TRANSAKSI / PENJUALAN - FRONTEND ONLY
// Menggunakan apiFetch() dan localStorage
// ============================================


// ========== LOAD HALAMAN TRANSAKSI ==========
async function loadTransaksi() {
    document.getElementById('pageTitle').innerText = 'Penjualan';

    const container = document.getElementById('pageContent');

    container.innerHTML = `
        <div class="transaksi-wrapper">

            <div class="produk-list">
                <h3>
                    <i class="fas fa-leaf"></i>
                    Daftar Tanaman
                </h3>

                <div style="display:flex; gap:10px; margin-bottom:15px; flex-wrap:wrap;">

                    <input
                        type="text"
                        id="searchProduk"
                        class="search-produk"
                        placeholder="🔍 Cari tanaman..."
                        oninput="searchProduk()"
                        style="flex:2; min-width:150px;"
                    >

                    <select
                        id="filterKategori"
                        class="search-produk"
                        onchange="filterByKategori()"
                        style="flex:1; min-width:120px;"
                    >
                        <option value="">Semua Kategori</option>
                        <option value="1">Bunga Mawar</option>
                        <option value="2">Bunga Lily</option>
                        <option value="3">Bunga Matahari</option>
                        <option value="4">Buket Campuran</option>
                    </select>

                </div>

                <div id="produkGrid" class="produk-grid"></div>
            </div>


            <div class="cart-area">
                <h3>
                    <i class="fas fa-shopping-basket"></i>
                    Keranjang
                </h3>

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

                        <tbody id="cartBody"></tbody>

                    </table>
                </div>


                <div class="total-bayar">
                    <span>
                        Total:
                        Rp <span id="cartTotal">0</span>
                    </span>
                </div>


                <div class="payment-section">

                    <label>💵 Jumlah Bayar</label>

                    <input
                        type="number"
                        id="bayarInput"
                        placeholder="Nominal pembayaran"
                        min="0"
                        oninput="hitungKembalian()"
                    >

                    <div id="kembalianInfo" class="kembalian-info"></div>

                    <button
                        class="btn-proses"
                        id="btnProsesTransaksi"
                        onclick="prosesTransaksi()"
                    >
                        <i class="fas fa-check-circle"></i>
                        Proses Penjualan
                    </button>

                </div>
            </div>

        </div>
    `;

    await loadProdukList();

    renderCart();
}


// ========== HELPER ESCAPE HTML ==========
function escapeTransaksiHTML(value) {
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


// ========== FORMAT RUPIAH ==========
function formatRupiahTransaksi(value) {
    return (Number(value) || 0).toLocaleString('id-ID');
}


// ========== FILTER KATEGORI ==========
async function filterByKategori() {
    await loadProdukList();
}


// ========== PENCARIAN PRODUK ==========
function searchProduk() {
    loadProdukList();
}


// ========== LOAD PRODUK ==========
async function loadProdukList() {
    try {
        const data = await apiFetch('/produk');

        const searchInput = document.getElementById('searchProduk');
        const kategoriInput = document.getElementById('filterKategori');

        if (!document.getElementById('produkGrid')) return;

        const search = searchInput?.value.trim().toLowerCase() || '';
        const kategori = kategoriInput?.value || '';

        let produk = Array.isArray(data) ? data : [];

        // Filter pencarian
        if (search) {
            produk = produk.filter(p =>
                String(p.nama_produk || '')
                    .toLowerCase()
                    .includes(search)
            );
        }

        // Filter kategori
        if (kategori) {
            produk = produk.filter(p =>
                String(p.id_kategori) === String(kategori)
            );
        }

        renderProdukGrid(produk);

    } catch (error) {
        console.error('Error load produk:', error);

        const grid = document.getElementById('produkGrid');

        if (grid) {
            grid.innerHTML = `
                <p style="text-align:center; padding:30px; color:#dc2626;">
                    Gagal memuat produk.
                </p>
            `;
        }
    }
}


// ========== RENDER PRODUK GRID ==========
function renderProdukGrid(produk) {
    const grid = document.getElementById('produkGrid');

    if (!grid) return;

    grid.innerHTML = '';

    if (!Array.isArray(produk) || produk.length === 0) {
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
        const harga = Number(p.harga_jual) || 0;
        const stok = Number(p.stok) || 0;
        const id = Number(p.id_produk);

        card.innerHTML = `
            <i
                class="fas fa-seedling"
                style="font-size:28px; color:#2d6a4f;"
            ></i>

            <h4>
                ${escapeTransaksiHTML(nama.substring(0, 20))}
            </h4>

            <div class="harga">
                Rp ${formatRupiahTransaksi(harga)}
            </div>

            <span style="font-size:0.7rem; color:#6c757d;">
                Stok: ${stok}
            </span>

            <button
                class="btn-add"
                ${stok <= 0 ? 'disabled' : ''}
                onclick="tambahKeCart(${id})"
            >
                ${stok <= 0 ? 'Stok Habis' : '+ Tambah'}
            </button>
        `;

        grid.appendChild(card);
    });
}


// ========== KERANJANG ==========
let cart = [];


// ========== TAMBAH KE KERANJANG ==========
async function tambahKeCart(id) {
    try {
        const produkList = await apiFetch('/produk');

        const produk = Array.isArray(produkList)
            ? produkList.find(p => Number(p.id_produk) === Number(id))
            : null;

        if (!produk) {
            alert('Produk tidak ditemukan!');
            return;
        }

        const stok = Number(produk.stok) || 0;
        const harga = Number(produk.harga_jual) || 0;
        const nama = produk.nama_produk || 'Produk';

        const exist = cart.find(item => item.id === Number(id));

        const jumlahDiKeranjang = exist ? exist.qty : 0;

        if (stok < jumlahDiKeranjang + 1) {
            alert(
                `⚠️ Stok "${nama}" tidak mencukupi!\n` +
                `Stok tersedia: ${stok}`
            );

            return;
        }

        if (exist) {
            exist.qty++;
            exist.stok = stok;
        } else {
            cart.push({
                id: Number(id),
                nama,
                harga,
                qty: 1,
                stok
            });
        }

        renderCart();

    } catch (error) {
        console.error('Error menambahkan produk:', error);

        alert('Gagal menambahkan produk ke keranjang.');
    }
}


// ========== UBAH JUMLAH PRODUK ==========
function ubahQty(id, delta) {
    const item = cart.find(i => i.id === Number(id));

    if (!item) return;

    const newQty = item.qty + delta;

    if (newQty <= 0) {
        cart = cart.filter(i => i.id !== Number(id));

        renderCart();

        return;
    }

    if (newQty > item.stok) {
        alert(
            `⚠️ Stok "${item.nama}" tidak mencukupi!\n` +
            `Stok tersedia: ${item.stok}`
        );

        return;
    }

    item.qty = newQty;

    renderCart();
}


// ========== HAPUS PRODUK DARI KERANJANG ==========
function hapusDariCart(id) {
    cart = cart.filter(i => i.id !== Number(id));

    renderCart();
}


// ========== HITUNG TOTAL KERANJANG ==========
function hitungTotalTransaksi() {
    return cart.reduce(
        (sum, item) => sum + (item.harga * item.qty),
        0
    );
}


// ========== RENDER KERANJANG ==========
function renderCart() {
    const tbody = document.getElementById('cartBody');

    if (!tbody) return;

    tbody.innerHTML = '';

    let total = 0;

    if (cart.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td
                    colspan="4"
                    style="text-align:center; padding:20px; color:#6c757d;"
                >
                    Keranjang kosong
                </td>
            </tr>
        `;

        const totalElement = document.getElementById('cartTotal');

        if (totalElement) {
            totalElement.innerText = '0';
        }

        const info = document.getElementById('kembalianInfo');

        if (info) {
            info.innerHTML = '';
        }

        return;
    }

    cart.forEach(item => {
        const subtotal = item.harga * item.qty;

        total += subtotal;

        tbody.innerHTML += `
            <tr>

                <td class="product-name">
                    ${escapeTransaksiHTML(item.nama.substring(0, 15))}
                </td>

                <td>
                    <div class="qty-control">

                        <button
                            class="qty-btn"
                            onclick="ubahQty(${item.id}, -1)"
                        >
                            -
                        </button>

                        <span class="qty-value">
                            ${item.qty}
                        </span>

                        <button
                            class="qty-btn"
                            onclick="ubahQty(${item.id}, 1)"
                        >
                            +
                        </button>

                    </div>
                </td>

                <td>
                    Rp ${formatRupiahTransaksi(subtotal)}
                </td>

                <td>
                    <button
                        class="delete-btn"
                        onclick="hapusDariCart(${item.id})"
                    >
                        <i class="fas fa-trash"></i>
                    </button>
                </td>

            </tr>
        `;
    });

    const totalElement = document.getElementById('cartTotal');

    if (totalElement) {
        totalElement.innerText = formatRupiahTransaksi(total);
    }

    hitungKembalian();
}


// ========== HITUNG KEMBALIAN ==========
function hitungKembalian() {
    const total = hitungTotalTransaksi();

    const bayar = Number(
        document.getElementById('bayarInput')?.value
    ) || 0;

    const kembali = bayar - total;

    const info = document.getElementById('kembalianInfo');

    if (!info) return;

    if (cart.length === 0) {
        info.innerHTML = '';
        return;
    }

    if (bayar <= 0) {
        info.innerHTML = `
            <div style="color:#6c757d; font-weight:500;">
                Masukkan nominal pembayaran
            </div>
        `;

        return;
    }

    if (kembali >= 0) {
        info.innerHTML = `
            <div style="color:#166534; font-weight:500;">
                ✅ Kembali: Rp ${formatRupiahTransaksi(kembali)}
            </div>
        `;
    } else {
        info.innerHTML = `
            <div style="color:#dc2626; font-weight:500;">
                ⚠️ Kurang: Rp ${formatRupiahTransaksi(Math.abs(kembali))}
            </div>
        `;
    }
}


// ========== PROSES TRANSAKSI ==========
async function prosesTransaksi() {

    // Validasi keranjang
    if (cart.length === 0) {
        alert('❌ Keranjang masih kosong!');

        return;
    }

    const total = hitungTotalTransaksi();

    const bayarInput = document.getElementById('bayarInput');

    const bayar = Number(bayarInput?.value);

    // Validasi pembayaran
    if (
        !Number.isFinite(bayar) ||
        bayar <= 0 ||
        bayar < total
    ) {
        alert('❌ Pembayaran kurang atau tidak valid!');

        bayarInput?.focus();

        return;
    }

    const tombol = document.getElementById('btnProsesTransaksi');

    if (tombol) {
        tombol.disabled = true;
        tombol.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            Memproses...
        `;
    }

    try {

        // Ambil data produk terbaru
        const produkList = await apiFetch('/produk');

        if (!Array.isArray(produkList)) {
            throw new Error('Data produk tidak valid.');
        }

        // Validasi stok terbaru
        for (const item of cart) {

            const produk = produkList.find(
                p => Number(p.id_produk) === Number(item.id)
            );

            if (!produk) {
                throw new Error(
                    `Produk "${item.nama}" tidak ditemukan.`
                );
            }

            const stokTerbaru = Number(produk.stok) || 0;

            if (stokTerbaru < item.qty) {

                item.stok = stokTerbaru;

                renderCart();

                throw new Error(
                    `Stok "${item.nama}" tidak mencukupi. ` +
                    `Stok tersedia: ${stokTerbaru}`
                );
            }
        }

        // Siapkan detail transaksi
        const items = cart.map(item => ({
            id_produk: item.id,
            jumlah: item.qty,
            subtotal: item.harga * item.qty
        }));

        // Simpan melalui adapter localStorage
        const result = await apiFetch('/transaksi', {
            method: 'POST',

            body: JSON.stringify({
                items,
                total_harga: total,
                bayar
            })
        });

        if (!result || result.success !== true) {
            throw new Error(
                result?.message || 'Transaksi tidak berhasil.'
            );
        }

        const kembalian = Number(result.kembalian) || (bayar - total);

        // Tampilkan notifikasi berhasil
        alert(
            `✅ PENJUALAN BERHASIL!\n\n` +
            `Total: Rp ${formatRupiahTransaksi(total)}\n` +
            `Bayar: Rp ${formatRupiahTransaksi(bayar)}\n` +
            `Kembalian: Rp ${formatRupiahTransaksi(kembalian)}`
        );

        // Kosongkan keranjang
        cart = [];

        if (bayarInput) {
            bayarInput.value = '';
        }

        renderCart();

        // Perbarui stok produk
        await loadProdukList();

    } catch (error) {

        console.error('Error proses transaksi:', error);

        alert(
            '❌ Gagal memproses transaksi:\n' +
            error.message
        );

    } finally {

        if (tombol) {
            tombol.disabled = false;

            tombol.innerHTML = `
                <i class="fas fa-check-circle"></i>
                Proses Penjualan
            `;
        }
    }
}
