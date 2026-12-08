
async function loadProduk() {
    if (currentUser.level !== 'admin') {
        alert('Akses ditolak! Hanya admin.');
        loadDashboard();
        return;
    }

    document.getElementById('pageTitle').innerText = 'Kelola Produk';

    const container = document.getElementById('pageContent');

    container.innerHTML = `
        <div style="background:white; border-radius:20px; padding:20px; border:1px solid #e9ecef;">
            <div class="produk-manage-header">
                <h3><i class="fas fa-boxes"></i> Data Produk</h3>
                <button onclick="openTambahModal()" class="btn-primary">
                    <i class="fas fa-plus"></i> Tambah Produk
                </button>
            </div>

            <div class="produk-table">
                <table style="width:100%; border-collapse:collapse;">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Kode</th>
                            <th>Nama Produk</th>
                            <th>Kategori</th>
                            <th>Harga Beli</th>
                            <th>Harga Jual</th>
                            <th>Stok</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="produkTableBody"></tbody>
                </table>
            </div>
        </div>

        <!-- MODAL TAMBAH PRODUK -->
        <div id="tambahModal"
            style="display:none; position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.5); z-index:1001; align-items:center; justify-content:center;">

            <div style="background:white; border-radius:16px; width:90%; max-width:400px; padding:14px 18px; max-height:85vh; overflow-y:auto;">
                <h3 style="margin-bottom:10px; font-size:1rem; color:#1e3a2f;">➕ Tambah Produk Baru</h3>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Kode Produk</label>
                    <input type="text" id="tambahKode" placeholder="Contoh: PRD001" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Nama Produk</label>
                    <input type="text" id="tambahNama" placeholder="Nama tanaman" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Kategori</label>
                    <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:6px;" id="kategoriOptions"></div>
                    <input type="hidden" id="tambahKategori" value="">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Harga Beli</label>
                    <input type="number" id="tambahHargaBeli" placeholder="0" min="0" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Harga Jual</label>
                    <input type="number" id="tambahHargaJual" placeholder="0" min="0" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:10px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Stok Awal</label>
                    <input type="number" id="tambahStok" placeholder="0" min="0" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="display:flex; gap:10px;">
                    <button onclick="closeTambahModal()" style="flex:1; padding:8px 16px; background:#f8f9fa; border:1px solid #dee2e6; border-radius:8px; cursor:pointer; font-size:0.8rem;">Batal</button>
                    <button onclick="saveTambah()" style="flex:1; padding:8px 16px; background:#2d6a4f; color:white; border:none; border-radius:8px; cursor:pointer; font-size:0.8rem;">Simpan</button>
                </div>
            </div>
        </div>

        <!-- MODAL EDIT PRODUK -->
        <div id="editModal"
            style="display:none; position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.5); z-index:1001; align-items:center; justify-content:center;">

            <div style="background:white; border-radius:16px; width:90%; max-width:400px; padding:14px 18px; max-height:85vh; overflow-y:auto;">
                <h3 style="margin-bottom:10px; font-size:1rem; color:#1e3a2f;">✏️ Edit Produk</h3>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Kode Produk</label>
                    <input type="text" id="editKode" readonly style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem; background:#f8f9fa; color:#6c757d;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Nama Produk</label>
                    <input type="text" id="editNama" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Kategori</label>
                    <input type="text" id="editKategori" readonly style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem; background:#f8f9fa; color:#6c757d;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Harga Beli</label>
                    <input type="number" id="editHargaBeli" min="0" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:6px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Harga Jual</label>
                    <input type="number" id="editHargaJual" min="0" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="margin-bottom:10px;">
                    <label style="display:block; margin-bottom:3px; font-size:0.7rem; color:#6c757d; font-weight:500;">Stok</label>
                    <input type="number" id="editStok" min="0" style="width:100%; padding:6px 10px; border:1px solid #e9ecef; border-radius:8px; font-size:0.8rem;">
                </div>

                <div style="display:flex; gap:10px;">
                    <button onclick="closeEditModal()" style="flex:1; padding:8px 16px; background:#f8f9fa; border:1px solid #dee2e6; border-radius:8px; cursor:pointer; font-size:0.8rem;">Batal</button>
                    <button onclick="saveEdit()" style="flex:1; padding:8px 16px; background:#2d6a4f; color:white; border:none; border-radius:8px; cursor:pointer; font-size:0.8rem;">Simpan</button>
                </div>
            </div>
        </div>
    `;

    await renderProdukTable();
}

// =====================================================
// LOAD KATEGORI UNTUK DROPDOWN
// =====================================================

async function loadKategoriOptions() {
    try {
        const kategori = await apiFetch('/kategori');
        const container = document.getElementById('kategoriOptions');

        if (!container) return;

        container.innerHTML = '';

        if (!kategori || kategori.length === 0) {
            container.innerHTML = '<p>Belum ada kategori. Tambahkan kategori terlebih dahulu.</p>';
            document.getElementById('tambahKategori').value = '';
            return;
        }

        const warna = ['🌿', '🌸', '🌱', '🌰', '🧪'];

        kategori.forEach((k, index) => {
            const chip = document.createElement('div');

            chip.className = 'kategori-chip';
            chip.dataset.id = k.id_kategori;
            chip.textContent = `${warna[index % warna.length]} ${k.nama_kategori}`;

            chip.onclick = function() {
                document.querySelectorAll('.kategori-chip').forEach(c => {
                    c.classList.remove('active');
                });

                this.classList.add('active');

                document.getElementById('tambahKategori').value = this.dataset.id;
            };

            if (index === 0) {
                chip.classList.add('active');
            }

            container.appendChild(chip);
        });

        document.getElementById('tambahKategori').value =
            kategori[0].id_kategori;

    } catch (error) {
        console.error('Error load kategori:', error);
        alert('Gagal memuat kategori: ' + error.message);
    }
}

// =====================================================
// TAMBAH PRODUK
// =====================================================

function openTambahModal() {
    document.getElementById('tambahKode').value = '';
    document.getElementById('tambahNama').value = '';
    document.getElementById('tambahHargaBeli').value = '';
    document.getElementById('tambahHargaJual').value = '';
    document.getElementById('tambahStok').value = '';

    document.getElementById('tambahModal').style.display = 'flex';

    loadKategoriOptions();
}

function closeTambahModal() {
    document.getElementById('tambahModal').style.display = 'none';
}

async function saveTambah() {
    const kode = document.getElementById('tambahKode').value.trim();
    const nama = document.getElementById('tambahNama').value.trim();
    const id_kategori = document.getElementById('tambahKategori').value;

    const hargaBeli = Number(document.getElementById('tambahHargaBeli').value);
    const hargaJual = Number(document.getElementById('tambahHargaJual').value);
    const stok = Number(document.getElementById('tambahStok').value || 0);

    if (!kode || !nama || !id_kategori ||
        document.getElementById('tambahHargaBeli').value === '' ||
        document.getElementById('tambahHargaJual').value === '') {
        alert('Semua field wajib diisi!');
        return;
    }

    if (hargaBeli < 0 || hargaJual < 0 || stok < 0) {
        alert('Harga dan stok tidak boleh bernilai negatif!');
        return;
    }

    try {
        const result = await apiFetch('/produk', {
            method: 'POST',
            body: JSON.stringify({
                kode_produk: kode,
                nama_produk: nama,
                id_kategori: Number(id_kategori),
                harga_beli: hargaBeli,
                harga_jual: hargaJual,
                stok: stok
            })
        });

        if (result && result.success === false) {
            throw new Error(result.message || 'Gagal menambahkan produk');
        }

        alert('✅ Produk berhasil ditambahkan!');

        closeTambahModal();

        await refreshProdukData();

    } catch (error) {
        console.error(error);
        alert('Gagal menambahkan produk: ' + error.message);
    }
}

// =====================================================
// EDIT PRODUK
// =====================================================

let currentEditId = null;

async function openEditModal(id) {
    try {
        const produk = await apiFetch(`/produk/${id}`);

        if (!produk) {
            throw new Error('Produk tidak ditemukan');
        }

        currentEditId = id;

        let namaKategori = '-';

        try {
            const kategori = await apiFetch('/kategori');

            const found = kategori.find(k =>
                Number(k.id_kategori) === Number(produk.id_kategori)
            );

            if (found) {
                namaKategori = found.nama_kategori;
            }

        } catch (error) {
            console.error('Gagal memuat kategori:', error);
        }

        document.getElementById('editKode').value = produk.kode_produk || '';
        document.getElementById('editNama').value = produk.nama_produk || '';
        document.getElementById('editKategori').value = namaKategori;
        document.getElementById('editHargaBeli').value = produk.harga_beli || 0;
        document.getElementById('editHargaJual').value = produk.harga_jual || 0;
        document.getElementById('editStok').value = produk.stok || 0;

        document.getElementById('editModal').style.display = 'flex';

    } catch (error) {
        console.error(error);
        alert('Gagal membuka data produk: ' + error.message);
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditId = null;
}

async function saveEdit() {
    if (!currentEditId) return;

    const newNama = document.getElementById('editNama').value.trim();
    const newHargaBeli = Number(document.getElementById('editHargaBeli').value);
    const newHargaJual = Number(document.getElementById('editHargaJual').value);
    const newStok = Number(document.getElementById('editStok').value);

    if (!newNama ||
        document.getElementById('editHargaBeli').value === '' ||
        document.getElementById('editHargaJual').value === '' ||
        document.getElementById('editStok').value === '') {
        alert('Semua field harus diisi dengan benar!');
        return;
    }

    if (newHargaBeli < 0 || newHargaJual < 0 || newStok < 0) {
        alert('Harga dan stok tidak boleh bernilai negatif!');
        return;
    }

    try {
        const produk = await apiFetch(`/produk/${currentEditId}`);

        const result = await apiFetch(`/produk/${currentEditId}`, {
            method: 'PUT',
            body: JSON.stringify({
                id_kategori: produk.id_kategori,
                kode_produk: produk.kode_produk,
                nama_produk: newNama,
                harga_beli: newHargaBeli,
                harga_jual: newHargaJual,
                stok: newStok
            })
        });

        if (result && result.success === false) {
            throw new Error(result.message || 'Gagal memperbarui produk');
        }

        alert('✅ Produk berhasil diupdate!');

        closeEditModal();

        await refreshProdukData();

    } catch (error) {
        console.error(error);
        alert('Gagal memperbarui produk: ' + error.message);
    }
}

// =====================================================
// RENDER TABEL PRODUK
// =====================================================

async function renderProdukTable() {
    try {
        const produk = await apiFetch('/produk');
        const tbody = document.getElementById('produkTableBody');

        if (!tbody) return;

        tbody.innerHTML = '';

        if (!produk || produk.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center; padding:20px;">
                        Belum ada data produk
                    </td>
                </tr>
            `;
            return;
        }

        produk.forEach(p => {
            tbody.innerHTML += `
                <tr>
                    <td>${p.id_produk}</td>
                    <td>${p.kode_produk || '-'}</td>
                    <td>${p.nama_produk || '-'}</td>
                    <td>${p.nama_kategori || '-'}</td>
                    <td>Rp ${(Number(p.harga_beli) || 0).toLocaleString('id-ID')}</td>
                    <td>Rp ${(Number(p.harga_jual) || 0).toLocaleString('id-ID')}</td>
                    <td>${p.stok || 0}</td>
                    <td style="white-space: nowrap;">
                        <button class="btn-edit"
                            onclick="openEditModal(${p.id_produk})">
                            Edit
                        </button>

                        <button class="btn-hapus"
                            onclick="hapusProduk(${p.id_produk})">
                            Hapus
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        console.error('Gagal memuat produk:', error);

        const tbody = document.getElementById('produkTableBody');

        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center;">
                        Gagal memuat data produk
                    </td>
                </tr>
            `;
        }
    }
}

// =====================================================
// HAPUS PRODUK
// =====================================================

async function hapusProduk(id) {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;

    try {
        const result = await apiFetch(`/produk/${id}`, {
            method: 'DELETE'
        });

        if (result && result.success === false) {
            throw new Error(result.message || 'Gagal menghapus produk');
        }

        alert('✅ Produk berhasil dihapus!');

        await refreshProdukData();

    } catch (error) {
        console.error(error);
        alert('Gagal menghapus produk: ' + error.message);
    }
}

// =====================================================
// REFRESH DATA PRODUK DI SELURUH HALAMAN
// =====================================================

async function refreshProdukData() {
    if (document.getElementById('produkTableBody')) {
        await renderProdukTable();
    }

    if (document.getElementById('produkGrid')) {
        await loadProdukList();
    }

    if (document.getElementById('produkGridBeli')) {
        await loadProdukPembelian();
    }
}
