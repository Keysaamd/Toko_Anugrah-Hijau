async function loadKategori() {
    if (currentUser.level !== 'admin') {
        alert('Akses ditolak! Hanya admin.');
        loadDashboard();
        return;
    }
    
    document.getElementById('pageTitle').innerText = 'Kelola Kategori';
    
    const container = document.getElementById('pageContent');
    container.innerHTML = `
        <div style="background:white; border-radius:24px; padding:20px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
                <h3><i class="fas fa-tags"></i> Data Kategori</h3>
                <button onclick="formTambahKategori()" style="background:#2d6a4f; color:white; border:none; padding:8px 20px; border-radius:40px;">
                    <i class="fas fa-plus"></i> Tambah Kategori
                </button>
            </div>
            <div class="laporan-table">
                <table>
                    <thead><tr><th>ID</th><th>Nama Kategori</th><th>Aksi</th></tr></thead>
                    <tbody id="kategoriTableBody"></tbody>
                </table>
            </div>
        </div>
    `;
    
    await renderKategoriTable();
}

async function renderKategoriTable() {
    try {
        const kategori = await apiFetch('/kategori');
        const tbody = document.getElementById('kategoriTableBody');
        tbody.innerHTML = '';
        
        kategori.forEach(k => {
            tbody.innerHTML += `
                <tr>
                    <td>${k.id_kategori}</td>
                    <td>${k.nama_kategori}</td>
                    <td>
                        <button class="btn-detail" onclick="editKategori(${k.id_kategori})">Edit</button>
                        <button class="btn-hapus" onclick="hapusKategori(${k.id_kategori})">Hapus</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
    }
}

function formTambahKategori() {
    const nama = prompt('Nama kategori:');
    if (!nama) return;
    
    fetch(`${API_URL}/kategori`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ nama_kategori: nama })
    }).then(() => {
        alert('Kategori berhasil ditambahkan!');
        renderKategoriTable();
    }).catch(err => alert('Error: ' + err.message));
}

async function editKategori(id) {
    try {
        const kategori = await apiFetch(`/kategori`);
        const item = kategori.find(k => k.id_kategori === id);
        const newNama = prompt('Nama baru:', item.nama_kategori);
        if (!newNama) return;
        
        await fetch(`${API_URL}/kategori/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ nama_kategori: newNama })
        });
        alert('Kategori berhasil diupdate!');
        renderKategoriTable();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function hapusKategori(id) {
    if (confirm('Yakin hapus kategori ini?')) {
        try {
            await fetch(`${API_URL}/kategori/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            alert('Kategori berhasil dihapus!');
            renderKategoriTable();
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
}