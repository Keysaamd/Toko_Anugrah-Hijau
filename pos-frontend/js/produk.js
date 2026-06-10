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
    `;
    
    // Modal Edit
    const editModalHtml = `
        <div id="editModal" style="display:none; position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.5); z-index:1001; align-items:center; justify-content:center;">
            <div style="background:white; border-radius:20px; width:90%; max-width:450px; padding:24px;">
                <h3 style="margin-bottom:20px; color:#1e3a2f;">✏️ Edit Produk</h3>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Nama Produk</label>
                    <input type="text" id="editNama" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Harga Beli</label>
                    <input type="number" id="editHargaBeli" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Harga Jual</label>
                    <input type="number" id="editHargaJual" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:20px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Stok</label>
                    <input type="number" id="editStok" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="display:flex; gap:12px;">
                    <button onclick="closeEditModal()" style="flex:1; padding:10px; background:#f8f9fa; border:1px solid #dee2e6; border-radius:12px; cursor:pointer;">Batal</button>
                    <button onclick="saveEdit()" style="flex:1; padding:10px; background:#2d6a4f; color:white; border:none; border-radius:12px; cursor:pointer;">Simpan</button>
                </div>
            </div>
        </div>
    `;
    
    // Modal Tambah dengan Chip Kategori
    const tambahModalHtml = `
        <div id="tambahModal" style="display:none; position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.5); z-index:1001; align-items:center; justify-content:center;">
            <div style="background:white; border-radius:20px; width:90%; max-width:450px; padding:24px;">
                <h3 style="margin-bottom:20px; color:#1e3a2f;">➕ Tambah Produk Baru</h3>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Kode Produk</label>
                    <input type="text" id="tambahKode" placeholder="Contoh: PRD001" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Nama Produk</label>
                    <input type="text" id="tambahNama" placeholder="Nama tanaman" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Kategori</label>
                    <div style="display:flex; flex-wrap:wrap; gap:8px;" id="kategoriOptions">
                        <div data-id="1" class="kategori-chip">🌿 Tanaman Hias Daun</div>
                        <div data-id="2" class="kategori-chip">🌸 Tanaman Hias Bunga</div>
                        <div data-id="3" class="kategori-chip">🌱 Tanaman Obat</div>
                        <div data-id="4" class="kategori-chip">🌰 Bibit</div>
                        <div data-id="5" class="kategori-chip">🧪 Pupuk & Perawatan</div>
                    </div>
                    <input type="hidden" id="tambahKategori" value="1">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Harga Beli</label>
                    <input type="number" id="tambahHargaBeli" placeholder="0" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:15px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Harga Jual</label>
                    <input type="number" id="tambahHargaJual" placeholder="0" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="margin-bottom:20px;">
                    <label style="display:block; margin-bottom:6px; font-size:0.8rem; color:#6c757d;">Stok Awal</label>
                    <input type="number" id="tambahStok" placeholder="0" style="width:100%; padding:10px; border:1px solid #e9ecef; border-radius:12px;">
                </div>
                <div style="display:flex; gap:12px;">
                    <button onclick="closeTambahModal()" style="flex:1; padding:10px; background:#f8f9fa; border:1px solid #dee2e6; border-radius:12px; cursor:pointer;">Batal</button>
                    <button onclick="saveTambah()" style="flex:1; padding:10px; background:#2d6a4f; color:white; border:none; border-radius:12px; cursor:pointer;">Simpan</button>
                </div>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', editModalHtml);
    container.insertAdjacentHTML('beforeend', tambahModalHtml);
    
    await renderProdukTable();
}

// ========== KATEGORI CHIP ==========
function initKategoriChip() {
    const chips = document.querySelectorAll('.kategori-chip');
    chips.forEach(chip => {
        chip.addEventListener('click', function() {
            chips.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('tambahKategori').value = this.dataset.id;
        });
    });
    if (chips.length) chips[0].classList.add('active');
}

// ========== EDIT PRODUK ==========
let currentEditId = null;

async function openEditModal(id) {
    try {
        const produk = await apiFetch(`/produk/${id}`);
        currentEditId = id;
        
        document.getElementById('editNama').value = produk.nama_produk;
        document.getElementById('editHargaBeli').value = produk.harga_beli;
        document.getElementById('editHargaJual').value = produk.harga_jual;
        document.getElementById('editStok').value = produk.stok;
        
        document.getElementById('editModal').style.display = 'flex';
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditId = null;
}

async function saveEdit() {
    if (!currentEditId) return;
    
    const newNama = document.getElementById('editNama').value;
    const newHargaBeli = parseInt(document.getElementById('editHargaBeli').value);
    const newHargaJual = parseInt(document.getElementById('editHargaJual').value);
    const newStok = parseInt(document.getElementById('editStok').value);
    
    if (!newNama || isNaN(newHargaBeli) || isNaN(newHargaJual) || isNaN(newStok)) {
        alert('Semua field harus diisi dengan benar!');
        return;
    }
    
    try {
        const produk = await apiFetch(`/produk/${currentEditId}`);
        
        await fetch(`${API_URL}/produk/${currentEditId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({
                id_kategori: produk.id_kategori,
                kode_produk: produk.kode_produk,
                nama_produk: newNama,
                harga_beli: newHargaBeli,
                harga_jual: newHargaJual,
                stok: newStok
            })
        });
        
        alert('✅ Produk berhasil diupdate!');
        closeEditModal();
        renderProdukTable();
        if (document.getElementById('produkGrid')) loadProdukList();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========== TAMBAH PRODUK ==========
function openTambahModal() {
    document.getElementById('tambahKode').value = '';
    document.getElementById('tambahNama').value = '';
    document.getElementById('tambahHargaBeli').value = '';
    document.getElementById('tambahHargaJual').value = '';
    document.getElementById('tambahStok').value = '';
    
    document.getElementById('tambahModal').style.display = 'flex';
    initKategoriChip();
}

function closeTambahModal() {
    document.getElementById('tambahModal').style.display = 'none';
}

async function saveTambah() {
    const kode = document.getElementById('tambahKode').value;
    const nama = document.getElementById('tambahNama').value;
    const id_kategori = document.getElementById('tambahKategori').value;
    const hargaBeli = parseInt(document.getElementById('tambahHargaBeli').value);
    const hargaJual = parseInt(document.getElementById('tambahHargaJual').value);
    const stok = parseInt(document.getElementById('tambahStok').value) || 0;
    
    if (!kode || !nama || isNaN(hargaBeli) || isNaN(hargaJual)) {
        alert('Kode, Nama, Harga Beli, dan Harga Jual wajib diisi!');
        return;
    }
    
    try {
        await fetch(`${API_URL}/produk`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                kode_produk: kode,
                nama_produk: nama,
                id_kategori: parseInt(id_kategori),
                harga_beli: hargaBeli,
                harga_jual: hargaJual,
                stok: stok
            })
        });
        
        alert('✅ Produk berhasil ditambahkan!');
        closeTambahModal();
        renderProdukTable();
        if (document.getElementById('produkGrid')) loadProdukList();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ========== RENDER TABEL PRODUK ==========
async function renderProdukTable() {
    try {
        const produk = await apiFetch('/produk');
        const tbody = document.getElementById('produkTableBody');
        tbody.innerHTML = '';
        
        produk.forEach(p => {
            tbody.innerHTML += `
                <tr>
                    <td>${p.id_produk}</td>
                    <td>${p.kode_produk}</td>
                    <td>${p.nama_produk}</td>
                    <td>${p.nama_kategori || '-'}</td>
                    <td>Rp ${(p.harga_beli || 0).toLocaleString('id-ID')}</td>
                    <td>Rp ${(p.harga_jual || 0).toLocaleString('id-ID')}</td>
                    <td>${p.stok || 0}</td>
                    <td style="white-space: nowrap;">
                        <button class="btn-edit" onclick="openEditModal(${p.id_produk})">Edit</button>
                        <button class="btn-hapus" onclick="hapusProduk(${p.id_produk})">Hapus</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
    }
}

// ========== HAPUS PRODUK ==========
async function hapusProduk(id) {
    if (confirm('Yakin ingin menghapus produk ini?')) {
        try {
            await fetch(`${API_URL}/produk/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            alert('Produk berhasil dihapus!');
            renderProdukTable();
            if (document.getElementById('produkGrid')) loadProdukList();
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
}