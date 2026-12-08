
// =====================================================
// KELOLA KATEGORI
// ANUGRAH HIJAU FLORIST & NURSERY
// FRONTEND DEMO - LOCAL STORAGE
// =====================================================

// =====================================================
// LOAD HALAMAN KATEGORI
// =====================================================

async function loadKategori() {
    if (currentUser.level !== 'admin') {
        alert('Akses ditolak! Hanya admin.');
        loadDashboard();
        return;
    }

    document.getElementById('pageTitle').innerText = 'Kelola Kategori';

    const container = document.getElementById('pageContent');

    container.innerHTML = `
        <div style="background:white; border-radius:20px; padding:20px; border:1px solid #e9ecef;">

            <div class="produk-manage-header">
                <h3><i class="fas fa-tags"></i> Data Kategori</h3>

                <button onclick="formTambahKategori()" class="btn-primary">
                    <i class="fas fa-plus"></i> Tambah Kategori
                </button>
            </div>

            <div class="laporan-table">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nama Kategori</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>

                    <tbody id="kategoriTableBody"></tbody>
                </table>
            </div>

        </div>
    `;

    await renderKategoriTable();
}

// =====================================================
// RENDER TABEL KATEGORI
// =====================================================

async function renderKategoriTable() {
    try {
        const kategori = await apiFetch('/kategori');

        const tbody = document.getElementById('kategoriTableBody');

        if (!tbody) return;

        tbody.innerHTML = '';

        if (!kategori || kategori.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="3" style="text-align:center; padding:20px;">
                        Belum ada kategori
                    </td>
                </tr>
            `;

            return;
        }

        kategori.forEach(k => {
            tbody.innerHTML += `
                <tr>
                    <td>${k.id_kategori}</td>

                    <td>${k.nama_kategori}</td>

                    <td>
                        <button class="btn-edit"
                            onclick="editKategori(${k.id_kategori})">
                            Edit
                        </button>

                        <button class="btn-hapus"
                            onclick="hapusKategori(${k.id_kategori})">
                            Hapus
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        console.error('Gagal memuat kategori:', error);

        const tbody = document.getElementById('kategoriTableBody');

        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="3" style="text-align:center;">
                        Gagal memuat data kategori
                    </td>
                </tr>
            `;
        }
    }
}

// =====================================================
// TAMBAH KATEGORI
// =====================================================

async function formTambahKategori() {
    const nama = prompt('Nama kategori:');

    if (nama === null) return;

    const namaKategori = nama.trim();

    if (!namaKategori) {
        alert('Nama kategori tidak boleh kosong!');
        return;
    }

    try {
        const result = await apiFetch('/kategori', {
            method: 'POST',
            body: JSON.stringify({
                nama_kategori: namaKategori
            })
        });

        if (result && result.success === false) {
            throw new Error(result.message || 'Gagal menambahkan kategori');
        }

        alert('✅ Kategori berhasil ditambahkan!');

        await refreshKategoriData();

    } catch (error) {
        console.error(error);
        alert('Gagal menambahkan kategori: ' + error.message);
    }
}

// =====================================================
// EDIT KATEGORI
// =====================================================

async function editKategori(id) {
    try {
        const kategori = await apiFetch('/kategori');

        const item = kategori.find(k =>
            Number(k.id_kategori) === Number(id)
        );

        if (!item) {
            alert('Kategori tidak ditemukan!');
            return;
        }

        const newNama = prompt('Nama baru:', item.nama_kategori);

        if (newNama === null) return;

        const namaKategori = newNama.trim();

        if (!namaKategori) {
            alert('Nama kategori tidak boleh kosong!');
            return;
        }

        const result = await apiFetch(`/kategori/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                nama_kategori: namaKategori
            })
        });

        if (result && result.success === false) {
            throw new Error(result.message || 'Gagal mengupdate kategori');
        }

        alert('✅ Kategori berhasil diupdate!');

        await refreshKategoriData();

    } catch (error) {
        console.error(error);
        alert('Gagal mengupdate kategori: ' + error.message);
    }
}

// =====================================================
// HAPUS KATEGORI
// =====================================================

async function hapusKategori(id) {
    if (!confirm('Yakin hapus kategori ini?')) return;

    try {
        const result = await apiFetch(`/kategori/${id}`, {
            method: 'DELETE'
        });

        if (result && result.success === false) {
            throw new Error(result.message || 'Gagal menghapus kategori');
        }

        alert('✅ Kategori berhasil dihapus!');

        await refreshKategoriData();

    } catch (error) {
        console.error(error);
        alert('Gagal menghapus kategori: ' + error.message);
    }
}

// =====================================================
// REFRESH DATA KATEGORI
// =====================================================

async function refreshKategoriData() {

    // Perbarui tabel kategori jika sedang dibuka.
    if (document.getElementById('kategoriTableBody')) {
        await renderKategoriTable();
    }

    // Perbarui pilihan kategori pada modal tambah produk.
    if (document.getElementById('kategoriOptions')) {
        await loadKategoriOptions();
    }

    // Perbarui filter kategori pembelian.
    if (document.getElementById('filterKategori')) {
        if (typeof loadKategoriOptionsBeli === 'function') {
            await loadKategoriOptionsBeli();
        }
    }

    // Perbarui halaman produk jika sedang dibuka.
    if (document.getElementById('produkTableBody')) {
        await renderProdukTable();
    }
}
