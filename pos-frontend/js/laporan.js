async function loadLaporan() {
    document.getElementById('pageTitle').innerText = 'Laporan Pendapatan';
    
    const container = document.getElementById('pageContent');
    container.innerHTML = `
        <div class="filter-area">
            <span><i class="fas fa-calendar-alt"></i> Periode:</span>
            <input type="date" id="tglAwal">
            <span>s/d</span>
            <input type="date" id="tglAkhir">
            <button class="btn-filter" onclick="filterLaporan()"><i class="fas fa-search"></i> Tampilkan</button>
            <button onclick="exportPDF()" class="btn-pdf"><i class="fas fa-file-pdf"></i> Export PDF</button>
            <span id="totalFilterInfo" style="font-weight:bold; margin-left:auto;">Total: Rp 0</span>
        </div>
        <div class="laporan-table">
            <table style="width:100%; border-collapse:collapse;">
                <thead>
                    <tr style="background:#f4f1ea;">
                        <th>ID</th>
                        <th>Tanggal</th>
                        <th>Total</th>
                        <th>Bayar</th>
                        <th>Kembali</th>
                        <th>Detail</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody id="laporanBody"></tbody>
            </table>
        </div>
    `;
    
    await filterLaporan();
}

async function filterLaporan() {
    const tglAwal = document.getElementById('tglAwal').value;
    const tglAkhir = document.getElementById('tglAkhir').value;
    
    let url = '/laporan';
    if (tglAwal && tglAkhir) {
        url += `?start_date=${tglAwal}&end_date=${tglAkhir}`;
    }
    
    try {
        const data = await apiFetch(url);
        if (Array.isArray(data)) {
            renderLaporanTable(data, { grand_total: 0 });
        } else {
            renderLaporanTable(data.laporan || [], data.summary || { grand_total: 0 });
        }
    } catch (error) {
        console.error(error);
        const tbody = document.getElementById('laporanBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:red;">Gagal memuat data: ' + error.message + '</td></tr>';
        }
    }
}

function renderLaporanTable(transaksi, summary) {
    const tbody = document.getElementById('laporanBody');
    tbody.innerHTML = '';
    
    if (!transaksi || transaksi.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Belum ada transaksi</td></tr>';
        return;
    }
    
    transaksi.forEach(tr => {
        const tanggal = new Date(tr.tanggal);
        const tglFormat = tanggal.toLocaleDateString('id-ID');
        
        let detailProduk = '';
        if (tr.detail && tr.detail.length > 0) {
            detailProduk = tr.detail.map(item => `${item.nama_produk} x${item.jumlah}`).join(', ');
        } else {
            detailProduk = `${tr.total_item} item`;
        }
        
        tbody.innerHTML += `
            <tr>
                <td>${tr.id_penjualan}</td>
                <td>${tglFormat}</td>
                <td>Rp ${(tr.total_harga || 0).toLocaleString('id-ID')}</td>
                <td>Rp ${(tr.bayar || 0).toLocaleString('id-ID')}</td>
                <td>Rp ${(tr.kembalian || 0).toLocaleString('id-ID')}</td>
                <td style="max-width:200px; overflow-x:auto;">${detailProduk}</td>
                <td>
                    <button class="btn-detail" onclick="cetakNota(${tr.id_penjualan})"><i class="fas fa-print"></i> Nota</button>
                    ${currentUser.level === 'admin' ? `<button class="btn-hapus" onclick="hapusTransaksi(${tr.id_penjualan})"><i class="fas fa-trash"></i> Hapus</button>` : ''}
                </td>
            </tr>
        `;
    });
    
    const grandTotal = summary?.grand_total || transaksi.reduce((sum, t) => sum + (t.total_harga || 0), 0);
    document.getElementById('totalFilterInfo').innerHTML = `Total: Rp ${grandTotal.toLocaleString('id-ID')}`;
}

function exportPDF() {
    const tglAwal = document.getElementById('tglAwal').value;
    const tglAkhir = document.getElementById('tglAkhir').value;
    let url = `${API_URL}/laporan/pdf`;
    if (tglAwal && tglAkhir) {
        url += `?start_date=${tglAwal}&end_date=${tglAkhir}`;
    }
    window.open(url, '_blank');
}

async function cetakNota(id) {
    try {
        const data = await apiFetch(`/transaksi/${id}`);
        const tr = data;
        
        const tanggal = new Date(tr.created_at);
        const tglFormat = tanggal.toLocaleDateString('id-ID');
        const jamFormat = tanggal.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        
        let notaHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Nota - Anugrah Hijau</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body {
                        font-family: 'Courier New', monospace;
                        background: #f5f5f5;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        padding: 20px;
                    }
                    .nota {
                        max-width: 320px;
                        width: 100%;
                        background: white;
                        padding: 20px;
                        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                    }
                    .header {
                        text-align: center;
                        border-bottom: 1px dashed #ccc;
                        padding-bottom: 12px;
                        margin-bottom: 12px;
                    }
                    .header h2 { font-size: 18px; letter-spacing: 2px; margin-bottom: 4px; }
                    .header p { font-size: 11px; color: #666; }
                    .info { margin-bottom: 15px; font-size: 11px; border-bottom: 1px dotted #eee; padding-bottom: 10px; }
                    .info-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
                    .items { width: 100%; margin-bottom: 15px; font-size: 11px; }
                    .items-header {
                        border-bottom: 1px solid #333;
                        padding-bottom: 5px;
                        margin-bottom: 8px;
                        font-weight: bold;
                    }
                    .item-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
                    .item-name { flex: 2; }
                    .item-qty { text-align: center; width: 40px; }
                    .item-price { text-align: right; min-width: 70px; }
                    .divider { border-top: 1px dashed #ccc; margin: 10px 0; }
                    .total-row { display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 6px; font-size: 12px; }
                    .payment-row { display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 11px; }
                    .footer {
                        text-align: center;
                        margin-top: 15px;
                        padding-top: 10px;
                        border-top: 1px dashed #ccc;
                        font-size: 10px;
                        color: #888;
                    }
                </style>
            </head>
            <body>
                <div class="nota">
                    <div class="header">
                        <h2>ANUGRAH HIJAU</h2>
                        <p>Florist & Nursery</p>
                        <p style="font-size:9px;">Tanaman Hias - Bibit - Pupuk</p>
                    </div>
                    <div class="info">
                        <div class="info-row"><span>No. Nota</span><span>#${tr.id_penjualan}</span></div>
                        <div class="info-row"><span>Tanggal</span><span>${tglFormat}</span></div>
                        <div class="info-row"><span>Waktu</span><span>${jamFormat}</span></div>
                    </div>
                    <div class="items">
                        <div class="items-header">
                            <div style="display:flex; justify-content:space-between;">
                                <span>Item</span>
                                <span style="width:40px; text-align:center;">Qty</span>
                                <span style="width:70px; text-align:right;">Harga</span>
                            </div>
                        </div>
                        ${tr.detail ? tr.detail.map(item => `
                            <div class="item-row">
                                <span class="item-name">${item.nama_produk}</span>
                                <span class="item-qty">${item.jumlah}</span>
                                <span class="item-price">${(item.subtotal || 0).toLocaleString('id-ID')}</span>
                            </div>
                        `).join('') : ''}
                    </div>
                    <div class="divider"></div>
                    <div class="total-row"><span>TOTAL</span><span>Rp ${(tr.total_harga || 0).toLocaleString('id-ID')}</span></div>
                    <div class="payment-row"><span>Bayar</span><span>Rp ${(tr.bayar || 0).toLocaleString('id-ID')}</span></div>
                    <div class="payment-row"><span>Kembali</span><span>Rp ${(tr.kembalian || 0).toLocaleString('id-ID')}</span></div>
                    <div class="footer">
                        <div>⭐ Terima kasih ⭐</div>
                        <div style="margin-top:5px;">Barang yang sudah dibeli</div>
                        <div>tidak dapat dikembalikan</div>
                    </div>
                </div>
            </body>
            </html>
        `;
        
        const win = window.open();
        win.document.write(notaHtml);
        win.document.close();
        win.print();
    } catch (error) {
        alert('Gagal mencetak nota: ' + error.message);
    }
}

async function hapusTransaksi(id) {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/transaksi/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                alert('Transaksi berhasil dihapus!');
                filterLaporan();
            } else {
                const error = await response.json();
                alert('Gagal menghapus: ' + (error.message || 'Error'));
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
}