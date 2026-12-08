
// =====================================================
// LAPORAN KEUANGAN DAN LAPORAN TRANSAKSI
// ANUGRAH HIJAU FLORIST & NURSERY
// FRONTEND DEMO - LOCAL STORAGE
// =====================================================

function formatRupiah(angka) {
    return `Rp ${(Number(angka) || 0).toLocaleString('id-ID')}`;
}

function formatTanggal(tanggal) {
    if (!tanggal) return '-';

    return new Date(tanggal).toLocaleDateString('id-ID');
}

function formatWaktu(tanggal) {
    if (!tanggal) return '-';

    return new Date(tanggal).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// =====================================================
// LOAD LAPORAN KEUANGAN (ADMIN)
// =====================================================

async function loadLaporan() {
    document.getElementById('pageTitle').innerText = 'Laporan Keuangan';

    const container = document.getElementById('pageContent');

    container.innerHTML = `
        <div class="filter-area">
            <span><i class="fas fa-calendar-alt"></i> Periode:</span>

            <input type="date" id="tglAwal">

            <span>s/d</span>

            <input type="date" id="tglAkhir">

            <button class="btn-filter" onclick="filterLaporan()">
                <i class="fas fa-search"></i> Tampilkan
            </button>

            <button onclick="exportPDFGabungan()" class="btn-pdf">
                <i class="fas fa-file-pdf"></i> Export PDF
            </button>

            <span id="totalFilterInfo"
                style="font-weight:bold; margin-left:auto;">
                Saldo: Rp 0
            </span>
        </div>

        <div class="stats-grid" style="margin-bottom:20px;">

            <div class="stat-card">
                <div class="stat-info">
                    <h3 style="color:#2d6a4f;">Total Pemasukan</h3>
                    <p id="totalPemasukan" style="color:#2d6a4f;">Rp 0</p>
                </div>
                <i class="fas fa-arrow-down fa-2x" style="color:#2d6a4f;"></i>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <h3 style="color:#dc2626;">Total Pengeluaran</h3>
                    <p id="totalPengeluaran" style="color:#dc2626;">Rp 0</p>
                </div>
                <i class="fas fa-arrow-up fa-2x" style="color:#dc2626;"></i>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <h3 style="color:#1e3a2f;">Saldo Akhir</h3>
                    <p id="saldoAkhir" style="color:#1e3a2f;">Rp 0</p>
                </div>
                <i class="fas fa-wallet fa-2x" style="color:#1e3a2f;"></i>
            </div>

        </div>

        <div class="laporan-table">
            <table>
                <thead>
                    <tr>
                        <th>Tanggal</th>
                        <th>Jenis</th>
                        <th>Keterangan</th>
                        <th style="text-align:right;">Pemasukan</th>
                        <th style="text-align:right;">Pengeluaran</th>
                        <th style="text-align:right;">Saldo</th>
                        <th>Aksi</th>
                    </tr>
                </thead>

                <tbody id="laporanBody"></tbody>
            </table>
        </div>

        <div id="detailPembelianModal"
            style="display:none; position:fixed; top:0; left:0;
            right:0; bottom:0; background:rgba(0,0,0,0.5);
            z-index:1001; align-items:center; justify-content:center;">

            <div style="background:white; border-radius:20px;
                width:90%; max-width:500px; padding:24px;">

                <h3 style="margin-bottom:20px; color:#1e3a2f;">
                    📋 Detail Pembelian
                </h3>

                <div id="detailPembelianContent"></div>

                <button onclick="closeDetailPembelian()"
                    style="width:100%; padding:10px; background:#2d6a4f;
                    color:white; border:none; border-radius:12px;
                    cursor:pointer; margin-top:15px;">
                    Tutup
                </button>

            </div>
        </div>
    `;

    await filterLaporan();
}

// =====================================================
// FILTER LAPORAN KEUANGAN
// =====================================================

async function filterLaporan() {
    const awal = document.getElementById('tglAwal')?.value || '';
    const akhir = document.getElementById('tglAkhir')?.value || '';

    if (awal && akhir && awal > akhir) {
        alert('Tanggal awal tidak boleh melebihi tanggal akhir!');
        return;
    }

    let url = '/laporan/gabungan';

    const params = new URLSearchParams();

    if (awal) params.append('start_date', awal);
    if (akhir) params.append('end_date', akhir);

    if (params.toString()) {
        url += `?${params.toString()}`;
    }

    try {
        const data = await apiFetch(url);

        renderLaporanTable(
            data.laporan || [],
            data.summary || {}
        );

    } catch (error) {
        console.error('Error filter laporan:', error);

        const tbody = document.getElementById('laporanBody');

        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;">
                        Gagal memuat laporan.
                    </td>
                </tr>
            `;
        }
    }
}

// =====================================================
// RENDER LAPORAN KEUANGAN
// =====================================================

function renderLaporanTable(laporan, summary) {
    const tbody = document.getElementById('laporanBody');

    if (!tbody) return;

    tbody.innerHTML = '';

    if (!laporan || laporan.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Belum ada data laporan
                </td>
            </tr>
        `;

        document.getElementById('totalPemasukan').innerText = formatRupiah(0);
        document.getElementById('totalPengeluaran').innerText = formatRupiah(0);
        document.getElementById('saldoAkhir').innerText = formatRupiah(0);
        document.getElementById('totalFilterInfo').innerText = 'Saldo: Rp 0';

        return;
    }

    const sortedLaporan = [...laporan].sort((a, b) => {
        return new Date(b.tanggal) - new Date(a.tanggal);
    });

    const isAdmin = currentUser.level === 'admin';

    sortedLaporan.forEach(item => {
        const jenis = item.jenis || 'Transaksi';

        let warnaJenis = '#6c757d';
        let aksiHtml = '';

        if (jenis === 'Penjualan') {
            warnaJenis = '#2d6a4f';

            aksiHtml = `
                <button class="btn-detail"
                    onclick="cetakNotaFromLaporan(${item.id_referensi})">
                    <i class="fas fa-print"></i> Nota
                </button>
            `;

            if (isAdmin) {
                aksiHtml += `
                    <button class="btn-hapus"
                        onclick="hapusTransaksiLaporan(${item.id_referensi})"
                        style="margin-left:4px;">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                `;
            }

        } else if (jenis === 'Pembelian') {
            warnaJenis = '#e07c4c';

            aksiHtml = `
                <button class="btn-detail"
                    onclick="lihatDetailPembelian(${item.id_referensi})">
                    <i class="fas fa-eye"></i> Detail
                </button>
            `;

            if (isAdmin) {
                aksiHtml += `
                    <button class="btn-hapus"
                        onclick="hapusPembelianLaporan(${item.id_referensi})"
                        style="margin-left:4px;">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                `;
            }
        }

        tbody.innerHTML += `
            <tr>
                <td>${formatTanggal(item.tanggal)}</td>

                <td>
                    <span style="color:${warnaJenis}; font-weight:500;">
                        ${jenis}
                    </span>
                </td>

                <td>${item.keterangan || '-'}</td>

                <td style="text-align:right; color:#2d6a4f;">
                    ${Number(item.pemasukan) > 0
                        ? formatRupiah(item.pemasukan)
                        : '-'}
                </td>

                <td style="text-align:right; color:#dc2626;">
                    ${Number(item.pengeluaran) > 0
                        ? formatRupiah(item.pengeluaran)
                        : '-'}
                </td>

                <td style="text-align:right; font-weight:bold;
                    color:${item.saldo >= 0 ? '#2d6a4f' : '#dc2626'};">
                    ${formatRupiah(item.saldo)}
                </td>

                <td style="text-align:center; white-space:nowrap;">
                    ${aksiHtml || '-'}
                </td>
            </tr>
        `;
    });

    const pemasukan = summary.total_pemasukan || 0;
    const pengeluaran = summary.total_pengeluaran || 0;
    const saldo = summary.saldo_akhir || 0;

    document.getElementById('totalPemasukan').innerText =
        formatRupiah(pemasukan);

    document.getElementById('totalPengeluaran').innerText =
        formatRupiah(pengeluaran);

    document.getElementById('saldoAkhir').innerText =
        formatRupiah(saldo);

    document.getElementById('totalFilterInfo').innerText =
        `Saldo: ${formatRupiah(saldo)}`;
}

// =====================================================
// LAPORAN TRANSAKSI UNTUK KASIR
// =====================================================

async function loadLaporanTransaksi() {
    document.getElementById('pageTitle').innerText = 'Laporan Transaksi';

    const container = document.getElementById('pageContent');

    container.innerHTML = `
        <div class="filter-area">
            <span><i class="fas fa-calendar-alt"></i> Periode:</span>

            <input type="date" id="tglAwalTransaksi">

            <span>s/d</span>

            <input type="date" id="tglAkhirTransaksi">

            <button class="btn-filter" onclick="filterLaporanTransaksi()">
                <i class="fas fa-search"></i> Tampilkan
            </button>

            <span id="totalFilterInfoTransaksi"
                style="font-weight:bold; margin-left:auto;">
                Total Transaksi: 0 | Total Pendapatan: Rp 0
            </span>
        </div>

        <div class="stats-grid"
            style="grid-template-columns:repeat(2, 1fr); margin-bottom:20px;">

            <div class="stat-card">
                <div class="stat-info">
                    <h3 style="color:#2d6a4f;">Total Penjualan</h3>
                    <p id="totalPenjualan" style="color:#2d6a4f;">Rp 0</p>
                </div>
                <i class="fas fa-arrow-down fa-2x" style="color:#2d6a4f;"></i>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <h3 style="color:#1e3a2f;">Total Transaksi</h3>
                    <p id="totalTransaksi" style="color:#1e3a2f;">0</p>
                </div>
                <i class="fas fa-receipt fa-2x" style="color:#1e3a2f;"></i>
            </div>

        </div>

        <div class="laporan-table">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tanggal</th>
                        <th>Total Item</th>
                        <th style="text-align:right;">Total Harga</th>
                        <th style="text-align:right;">Bayar</th>
                        <th style="text-align:right;">Kembalian</th>
                        <th>Aksi</th>
                    </tr>
                </thead>

                <tbody id="laporanTransaksiBody"></tbody>
            </table>
        </div>
    `;

    await loadAllTransaksi();
}

// =====================================================
// LOAD SEMUA TRANSAKSI
// =====================================================

async function loadAllTransaksi() {
    try {
        const data = await apiFetch('/transaksi');

        renderLaporanTransaksi(data || []);

    } catch (error) {
        console.error(error);

        alert('Gagal memuat data: ' + error.message);
    }
}

// =====================================================
// FILTER LAPORAN TRANSAKSI
// =====================================================

async function filterLaporanTransaksi() {
    const awal = document.getElementById('tglAwalTransaksi')?.value;
    const akhir = document.getElementById('tglAkhirTransaksi')?.value;

    if (!awal || !akhir) {
        alert('Silakan pilih periode tanggal terlebih dahulu!');
        return;
    }

    if (awal > akhir) {
        alert('Tanggal awal tidak boleh melebihi tanggal akhir!');
        return;
    }

    try {
        const allData = await apiFetch('/transaksi');

        const startDate = new Date(`${awal}T00:00:00`);
        const endDate = new Date(`${akhir}T23:59:59`);

        const filteredData = allData.filter(tr => {
            const tanggal = new Date(tr.tanggal || tr.created_at);

            return tanggal >= startDate && tanggal <= endDate;
        });

        renderLaporanTransaksi(filteredData);

    } catch (error) {
        console.error(error);

        alert('Gagal memuat data: ' + error.message);
    }
}

// =====================================================
// RENDER LAPORAN TRANSAKSI
// =====================================================

function renderLaporanTransaksi(transaksi) {
    const tbody = document.getElementById('laporanTransaksiBody');

    if (!tbody) return;

    tbody.innerHTML = '';

    if (!transaksi || transaksi.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Belum ada transaksi
                </td>
            </tr>
        `;

        document.getElementById('totalFilterInfoTransaksi').innerText =
            'Total Transaksi: 0 | Total Pendapatan: Rp 0';

        document.getElementById('totalPenjualan').innerText = formatRupiah(0);
        document.getElementById('totalTransaksi').innerText = '0';

        return;
    }

    let totalPendapatan = 0;

    transaksi.forEach(tr => {
        const total = Number(tr.total_harga) || 0;

        totalPendapatan += total;

        const id = tr.id_penjualan || tr.id_transaksi || tr.id;

        tbody.innerHTML += `
            <tr>
                <td>${id}</td>

                <td>
                    ${formatTanggal(tr.tanggal || tr.created_at)}
                    ${formatWaktu(tr.tanggal || tr.created_at)}
                </td>

                <td>${tr.total_item || 0}</td>

                <td style="text-align:right; font-weight:500; color:#2d6a4f;">
                    ${formatRupiah(total)}
                </td>

                <td style="text-align:right;">
                    ${formatRupiah(tr.bayar)}
                </td>

                <td style="text-align:right; color:#2d6a4f;">
                    ${formatRupiah(tr.kembalian)}
                </td>

                <td>
                    <button class="btn-detail"
                        onclick="cetakNotaTransaksi(${id})">
                        <i class="fas fa-print"></i> Nota
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById('totalFilterInfoTransaksi').innerText =
        `Total Transaksi: ${transaksi.length} | Total Pendapatan: ${formatRupiah(totalPendapatan)}`;

    document.getElementById('totalPenjualan').innerText =
        formatRupiah(totalPendapatan);

    document.getElementById('totalTransaksi').innerText =
        transaksi.length;
}

// =====================================================
// CETAK NOTA TRANSAKSI
// =====================================================

async function cetakNotaFromLaporan(id) {
    await cetakNotaTransaksi(id);
}

async function cetakNotaTransaksi(id) {
    try {
        const tr = await apiFetch(`/transaksi/${id}`);

        const tanggal = new Date(tr.created_at || tr.tanggal);

        const detail = tr.detail || tr.items || [];

        const detailHTML = detail.map(item => `
            <div class="item-row">
                <span class="item-name">${item.nama_produk || item.nama || '-'}</span>
                <span class="item-qty">${item.jumlah || item.qty || 0}</span>
                <span class="item-price">
                    ${(Number(item.subtotal) || 0).toLocaleString('id-ID')}
                </span>
            </div>
        `).join('');

        const notaHtml = `
            <!DOCTYPE html>
            <html lang="id">
            <head>
                <meta charset="UTF-8">
                <title>Nota - Anugrah Hijau</title>

                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }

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
                    }

                    .header {
                        text-align: center;
                        border-bottom: 1px dashed #ccc;
                        padding-bottom: 12px;
                        margin-bottom: 12px;
                    }

                    .header h2 {
                        font-size: 18px;
                        letter-spacing: 2px;
                        margin-bottom: 4px;
                    }

                    .header p {
                        font-size: 11px;
                        color: #666;
                    }

                    .info {
                        margin-bottom: 15px;
                        font-size: 11px;
                        border-bottom: 1px dotted #eee;
                        padding-bottom: 10px;
                    }

                    .info-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 4px;
                    }

                    .item-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 6px;
                        font-size: 11px;
                    }

                    .item-name {
                        flex: 2;
                    }

                    .item-qty {
                        width: 35px;
                        text-align: center;
                    }

                    .item-price {
                        min-width: 75px;
                        text-align: right;
                    }

                    .divider {
                        border-top: 1px dashed #ccc;
                        margin: 10px 0;
                    }

                    .total-row,
                    .payment-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 6px;
                        font-size: 11px;
                    }

                    .total-row {
                        font-weight: bold;
                        font-size: 12px;
                    }

                    .footer {
                        text-align: center;
                        margin-top: 15px;
                        padding-top: 10px;
                        border-top: 1px dashed #ccc;
                        font-size: 10px;
                        color: #888;
                    }

                    @media print {
                        body {
                            background: white;
                            padding: 0;
                        }

                        .nota {
                            box-shadow: none;
                        }
                    }
                </style>
            </head>

            <body>
                <div class="nota">

                    <div class="header">
                        <h2>ANUGRAH HIJAU</h2>
                        <p>Florist & Nursery</p>
                        <p>Tanaman Hias - Bibit - Pupuk</p>
                    </div>

                    <div class="info">
                        <div class="info-row">
                            <span>No. Nota</span>
                            <span>#${tr.id_penjualan || tr.id || id}</span>
                        </div>

                        <div class="info-row">
                            <span>Tanggal</span>
                            <span>${formatTanggal(tanggal)}</span>
                        </div>

                        <div class="info-row">
                            <span>Waktu</span>
                            <span>${formatWaktu(tanggal)}</span>
                        </div>
                    </div>

                    <div style="margin-bottom:10px;">
                        ${detailHTML || '<p>Tidak ada detail produk</p>'}
                    </div>

                    <div class="divider"></div>

                    <div class="total-row">
                        <span>TOTAL</span>
                        <span>${formatRupiah(tr.total_harga)}</span>
                    </div>

                    <div class="payment-row">
                        <span>Bayar</span>
                        <span>${formatRupiah(tr.bayar)}</span>
                    </div>

                    <div class="payment-row">
                        <span>Kembali</span>
                        <span>${formatRupiah(tr.kembalian)}</span>
                    </div>

                    <div class="footer">
                        <div>⭐ Terima kasih ⭐</div>
                        <div style="margin-top:5px;">
                            Barang yang sudah dibeli
                        </div>
                        <div>tidak dapat dikembalikan</div>
                    </div>

                </div>
            </body>
            </html>
        `;

        const win = window.open('', '_blank');

        if (!win) {
            alert('Izinkan pop-up browser untuk mencetak nota.');
            return;
        }

        win.document.write(notaHtml);
        win.document.close();

        win.onload = function() {
            win.focus();
            win.print();
        };

    } catch (error) {
        console.error('Error cetak nota:', error);
        alert('Gagal mencetak nota: ' + error.message);
    }
}

// =====================================================
// HAPUS TRANSAKSI (ADMIN)
// =====================================================

async function hapusTransaksiLaporan(id) {
    if (!confirm(
        '⚠️ Yakin ingin menghapus transaksi ini?\n\nStok produk akan dikembalikan.'
    )) return;

    try {
        const result = await apiFetch(`/transaksi/${id}`, {
            method: 'DELETE'
        });

        if (result && result.success) {
            alert('✅ Transaksi berhasil dihapus!');

            await filterLaporan();

        } else {
            alert('❌ Gagal: ' + (result?.message || 'Error'));
        }

    } catch (error) {
        console.error(error);
        alert('Error: ' + error.message);
    }
}

// =====================================================
// HAPUS PEMBELIAN (ADMIN)
// =====================================================

async function hapusPembelianLaporan(id) {
    if (!confirm(
        '⚠️ Yakin ingin menghapus pembelian ini?\n\nStok produk akan dikurangi.'
    )) return;

    try {
        const result = await apiFetch(`/pembelian/${id}`, {
            method: 'DELETE'
        });

        if (result && result.success) {
            alert('✅ Pembelian berhasil dihapus!');

            await filterLaporan();

        } else {
            alert('❌ Gagal: ' + (result?.message || 'Error'));
        }

    } catch (error) {
        console.error(error);
        alert('Error: ' + error.message);
    }
}

// =====================================================
// DETAIL PEMBELIAN
// =====================================================

async function lihatDetailPembelian(id) {
    try {
        const data = await apiFetch(`/pembelian/${id}`);

        const content = document.getElementById('detailPembelianContent');
        const modal = document.getElementById('detailPembelianModal');

        if (!content || !modal) {
            alert('Tampilan detail pembelian tidak tersedia.');
            return;
        }

        const tanggal = new Date(data.created_at || data.tanggal);

        let detailItems = '';

        if (data.detail && data.detail.length > 0) {
            data.detail.forEach(item => {
                detailItems += `
                    <div style="display:flex; justify-content:space-between;
                        gap:10px; padding:6px 0;
                        border-bottom:1px solid #f0e2d4;">

                        <span>${item.nama_produk || '-'}</span>
                        <span>x${item.jumlah || 0}</span>
                        <span>${formatRupiah(item.subtotal)}</span>
                    </div>
                `;
            });
        } else {
            detailItems = '<p>Tidak ada detail produk</p>';
        }

        content.innerHTML = `
            <div style="margin-bottom:15px;">
                <p><strong>ID:</strong> ${data.id_pembelian || id}</p>
                <p><strong>Tanggal:</strong> ${tanggal.toLocaleString('id-ID')}</p>
                <p><strong>Supplier:</strong> ${data.nama_supplier || '-'}</p>
                <p><strong>Total Item:</strong> ${data.total_item || 0}</p>
                <p><strong>Total Harga:</strong> ${formatRupiah(data.total_harga)}</p>
            </div>

            <div style="border-top:1px solid #dee2e6; padding-top:10px;">
                <p><strong>Detail Produk:</strong></p>
                ${detailItems}
            </div>
        `;

        modal.style.display = 'flex';

    } catch (error) {
        console.error(error);
        alert('Gagal memuat detail pembelian: ' + error.message);
    }
}

function closeDetailPembelian() {
    const modal = document.getElementById('detailPembelianModal');

    if (modal) {
        modal.style.display = 'none';
    }
}

// =====================================================
// EXPORT LAPORAN KE PDF MELALUI BROWSER
// =====================================================

function exportPDFGabungan() {
    const awal = document.getElementById('tglAwal')?.value || '';
    const akhir = document.getElementById('tglAkhir')?.value || '';

    const tabel = document.getElementById('laporanBody');

    if (!tabel) {
        alert('Data laporan tidak ditemukan!');
        return;
    }

    if (tabel.querySelectorAll('tr').length === 0) {
        alert('Belum ada data laporan untuk dicetak!');
        return;
    }

    const tableElement = tabel.closest('table');

    if (!tableElement) {
        alert('Tabel laporan tidak ditemukan!');
        return;
    }

    const printWindow = window.open('', '_blank');

    if (!printWindow) {
        alert('Izinkan pop-up browser untuk mencetak laporan.');
        return;
    }

    const tableClone = tableElement.cloneNode(true);

    // Menghilangkan kolom aksi dari hasil cetak.
    tableClone.querySelectorAll('tr').forEach(row => {
        if (row.lastElementChild) {
            row.removeChild(row.lastElementChild);
        }
    });

    const pemasukan =
        document.getElementById('totalPemasukan')?.innerText || 'Rp 0';

    const pengeluaran =
        document.getElementById('totalPengeluaran')?.innerText || 'Rp 0';

    const saldo =
        document.getElementById('saldoAkhir')?.innerText || 'Rp 0';

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">

            <title>Laporan Keuangan Anugrah Hijau</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #222;
                }

                h2, p {
                    text-align: center;
                }

                .summary {
                    display: flex;
                    justify-content: space-between;
                    gap: 15px;
                    margin: 25px 0;
                }

                .summary div {
                    flex: 1;
                    border: 1px solid #ddd;
                    padding: 12px;
                    text-align: center;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 12px;
                }

                th, td {
                    border: 1px solid #ddd;
                    padding: 9px;
                }

                th {
                    background: #e8f1eb;
                }

                @media print {
                    body {
                        padding: 0;
                    }
                }
            </style>
        </head>

        <body>

            <h2>ANUGRAH HIJAU</h2>
            <p>Florist & Nursery</p>
            <p><strong>LAPORAN KEUANGAN</strong></p>

            <p>
                Periode: ${awal || 'Semua'} s/d ${akhir || 'Semua'}
            </p>

            <div class="summary">
                <div>
                    <strong>Total Pemasukan</strong>
                    <p>${pemasukan}</p>
                </div>

                <div>
                    <strong>Total Pengeluaran</strong>
                    <p>${pengeluaran}</p>
                </div>

                <div>
                    <strong>Saldo Akhir</strong>
                    <p>${saldo}</p>
                </div>
            </div>

            ${tableClone.outerHTML}

            <p style="margin-top:30px;">
                Dicetak pada ${new Date().toLocaleString('id-ID')}
            </p>

        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
        printWindow.print();
    }, 300);
}
