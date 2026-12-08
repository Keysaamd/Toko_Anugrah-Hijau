
 // =====================================================
 // ANUGRAH HIJAU FLORIST & NURSERY
 // API DEMO - TANPA BACKEND
 // Penyimpanan: Browser LocalStorage
 // =====================================================

const API_URL = '/api';

let authToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || '{}');

// =====================================================
// STORAGE
// =====================================================

const DEMO_STORAGE = {
    kategori: 'anugrah_demo_kategori',
    produk: 'anugrah_demo_produk',
    supplier: 'anugrah_demo_supplier',
    transaksi: 'anugrah_demo_transaksi',
    pembelian: 'anugrah_demo_pembelian'
};

function getDemoData(key, defaultValue = []) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : defaultValue;
    } catch (error) {
        console.error('Gagal membaca data:', error);
        return defaultValue;
    }
}

function saveDemoData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function nextId(items, field) {
    return items.reduce(
        (max, item) => Math.max(max, Number(item[field]) || 0),
        0
    ) + 1;
}

function getRequestBody(options) {
    if (!options.body) return {};

    try {
        return typeof options.body === 'string'
            ? JSON.parse(options.body)
            : options.body;
    } catch {
        return {};
    }
}

function demoError(message) {
    return {
        success: false,
        message
    };
}

// =====================================================
// INISIALISASI DATA DEMO
// =====================================================

function initializeDemoData() {
    if (!localStorage.getItem(DEMO_STORAGE.kategori)) {
        saveDemoData(DEMO_STORAGE.kategori, [
            { id_kategori: 1, nama_kategori: 'Bunga Mawar' },
            { id_kategori: 2, nama_kategori: 'Bunga Lily' },
            { id_kategori: 3, nama_kategori: 'Bunga Matahari' },
            { id_kategori: 4, nama_kategori: 'Buket Campuran' }
        ]);
    }

    if (!localStorage.getItem(DEMO_STORAGE.produk)) {
        saveDemoData(DEMO_STORAGE.produk, [
            {
                id_produk: 1,
                kode_produk: 'PRD001',
                nama_produk: 'Buket Mawar Merah',
                id_kategori: 1,
                harga_beli: 100000,
                harga_jual: 150000,
                stok: 20
            },
            {
                id_produk: 2,
                kode_produk: 'PRD002',
                nama_produk: 'Buket Lily Putih',
                id_kategori: 2,
                harga_beli: 140000,
                harga_jual: 200000,
                stok: 15
            },
            {
                id_produk: 3,
                kode_produk: 'PRD003',
                nama_produk: 'Buket Matahari',
                id_kategori: 3,
                harga_beli: 85000,
                harga_jual: 125000,
                stok: 18
            },
            {
                id_produk: 4,
                kode_produk: 'PRD004',
                nama_produk: 'Buket Romantic',
                id_kategori: 4,
                harga_beli: 175000,
                harga_jual: 250000,
                stok: 10
            }
        ]);
    }

    if (!localStorage.getItem(DEMO_STORAGE.supplier)) {
        saveDemoData(DEMO_STORAGE.supplier, [
            { id_supplier: 1, nama: 'Supplier Tanaman Utama' },
            { id_supplier: 2, nama: 'Supplier Bunga Segar' }
        ]);
    }

    if (!localStorage.getItem(DEMO_STORAGE.transaksi)) {
        saveDemoData(DEMO_STORAGE.transaksi, []);
    }

    if (!localStorage.getItem(DEMO_STORAGE.pembelian)) {
        saveDemoData(DEMO_STORAGE.pembelian, []);
    }

    // Normalisasi data lama agar cocok dengan halaman aplikasi.
    let kategori = getDemoData(DEMO_STORAGE.kategori);
    kategori = kategori.map(item => ({
        id_kategori: Number(item.id_kategori ?? item.id),
        nama_kategori: item.nama_kategori ?? item.nama ?? ''
    }));
    saveDemoData(DEMO_STORAGE.kategori, kategori);

    let produk = getDemoData(DEMO_STORAGE.produk);
    produk = produk.map(item => ({
        id_produk: Number(item.id_produk ?? item.id),
        kode_produk: item.kode_produk ?? `PRD${String(item.id_produk ?? item.id).padStart(3, '0')}`,
        nama_produk: item.nama_produk ?? item.nama ?? '',
        id_kategori: Number(item.id_kategori ?? item.kategori_id ?? 0),
        harga_beli: Number(item.harga_beli ?? 0),
        harga_jual: Number(item.harga_jual ?? item.harga ?? 0),
        stok: Number(item.stok ?? 0)
    }));
    saveDemoData(DEMO_STORAGE.produk, produk);
}

initializeDemoData();

// =====================================================
// AUTH HELPER
// =====================================================

function getHeaders() {
    const token = localStorage.getItem('token');

    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
}

function updateAuthToken(token, user) {
    authToken = token;
    currentUser = user;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

// =====================================================
// DATA HELPER
// =====================================================

function getKategori() {
    return getDemoData(DEMO_STORAGE.kategori);
}

function getProduk() {
    return getDemoData(DEMO_STORAGE.produk);
}

function getSupplier() {
    return getDemoData(DEMO_STORAGE.supplier);
}

function getTransaksi() {
    return getDemoData(DEMO_STORAGE.transaksi);
}

function getPembelian() {
    return getDemoData(DEMO_STORAGE.pembelian);
}

function simpanProduk(data) {
    saveDemoData(DEMO_STORAGE.produk, data);
}

function formatTanggalISO() {
    return new Date().toISOString();
}

function cariProduk(id, produk = getProduk()) {
    return produk.find(item =>
        Number(item.id_produk) === Number(id)
    );
}

function hitungTotalItem(items) {
    return (items || []).reduce(
        (total, item) => total + Number(item.jumlah || 0),
        0
    );
}

function buatDetail(items, produk) {
    return (items || []).map(item => {
        const p = cariProduk(item.id_produk, produk);

        return {
            id_produk: Number(item.id_produk),
            nama_produk: p?.nama_produk || item.nama_produk || '-',
            jumlah: Number(item.jumlah || 0),
            subtotal: Number(
                item.subtotal ??
                (Number(item.jumlah || 0) * Number(p?.harga_jual || 0))
            )
        };
    });
}

function tambahStok(items, arah) {
    const produk = getProduk();

    for (const item of items || []) {
        const p = cariProduk(item.id_produk, produk);

        if (!p) {
            return demoError('Produk tidak ditemukan');
        }

        const jumlah = Number(item.jumlah || 0);

        if (jumlah <= 0) {
            return demoError('Jumlah produk tidak valid');
        }

        if (arah < 0 && p.stok < jumlah) {
            return demoError(`Stok ${p.nama_produk} tidak mencukupi`);
        }
    }

    (items || []).forEach(item => {
        const p = cariProduk(item.id_produk, produk);
        p.stok += Number(item.jumlah) * arah;
    });

    simpanProduk(produk);

    return { success: true };
}

// =====================================================
// API FETCH SIMULASI
// Hasil GET berupa array/objek langsung,
// mengikuti format yang digunakan file fitur.
// =====================================================

async function apiFetch(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const body = getRequestBody(options);

    const url = new URL(endpoint, window.location.origin);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    // =================================================
    // DASHBOARD
    // =================================================

    if (path === '/dashboard') {
        const produk = getProduk();
        const transaksi = getTransaksi();
        const pembelian = getPembelian();

        const hariIni = new Date().toISOString().slice(0, 10);

        const transaksiHariIni = transaksi.filter(item =>
            String(item.tanggal || item.created_at || '').slice(0, 10) === hariIni
        );

        const pembelianHariIni = pembelian.filter(item =>
            String(item.tanggal || item.created_at || '').slice(0, 10) === hariIni
        );

        return {
            total_produk: produk.length,
            transaksi_hari_ini: transaksiHariIni.length,
            pendapatan_hari_ini: transaksiHariIni.reduce(
                (total, item) => total + Number(item.total_harga || 0), 0
            ),
            pengeluaran_hari_ini: pembelianHariIni.reduce(
                (total, item) => total + Number(item.total_harga || 0), 0
            )
        };
    }

    // =================================================
    // KATEGORI
    // =================================================

    if (path === '/kategori') {
        let data = getKategori();

        if (method === 'GET') {
            return data;
        }

        if (method === 'POST') {
            const nama = String(body.nama_kategori || '').trim();

            if (!nama) return demoError('Nama kategori wajib diisi');

            if (data.some(item =>
                item.nama_kategori.toLowerCase() === nama.toLowerCase()
            )) {
                return demoError('Kategori sudah tersedia');
            }

            const item = {
                id_kategori: nextId(data, 'id_kategori'),
                nama_kategori: nama
            };

            data.push(item);
            saveDemoData(DEMO_STORAGE.kategori, data);

            return { success: true, data: item };
        }
    }

    const kategoriMatch = path.match(/^\/kategori\/(\d+)$/);

    if (kategoriMatch) {
        const id = Number(kategoriMatch[1]);
        let data = getKategori();

        if (method === 'PUT') {
            const item = data.find(k => k.id_kategori === id);

            if (!item) return demoError('Kategori tidak ditemukan');

            const nama = String(body.nama_kategori || '').trim();

            if (!nama) return demoError('Nama kategori wajib diisi');

            item.nama_kategori = nama;

            saveDemoData(DEMO_STORAGE.kategori, data);

            return { success: true, message: 'Kategori berhasil diperbarui' };
        }

        if (method === 'DELETE') {
            const masihDipakai = getProduk().some(p =>
                Number(p.id_kategori) === id
            );

            if (masihDipakai) {
                return demoError('Kategori masih digunakan oleh produk');
            }

            data = data.filter(k => k.id_kategori !== id);

            saveDemoData(DEMO_STORAGE.kategori, data);

            return { success: true, message: 'Kategori berhasil dihapus' };
        }
    }

    // =================================================
    // PRODUK BERDASARKAN KATEGORI
    // =================================================

    const produkKategoriMatch = path.match(/^\/produk\/kategori\/(\d+)$/);

    if (produkKategoriMatch && method === 'GET') {
        const idKategori = Number(produkKategoriMatch[1]);

        return getProduk().filter(p =>
            Number(p.id_kategori) === idKategori
        );
    }

    // =================================================
    // PRODUK
    // =================================================

    if (path === '/produk') {
        let data = getProduk();

        if (method === 'GET') {
            const kategori = getKategori();

            return data.map(p => ({
                ...p,
                nama_kategori: kategori.find(k =>
                    Number(k.id_kategori) === Number(p.id_kategori)
                )?.nama_kategori || '-'
            }));
        }

        if (method === 'POST') {
            const kode = String(body.kode_produk || '').trim();
            const nama = String(body.nama_produk || '').trim();

            if (!kode || !nama) {
                return demoError('Kode dan nama produk wajib diisi');
            }

            if (data.some(p => p.kode_produk.toLowerCase() === kode.toLowerCase())) {
                return demoError('Kode produk sudah digunakan');
            }

            const item = {
                id_produk: nextId(data, 'id_produk'),
                kode_produk: kode,
                nama_produk: nama,
                id_kategori: Number(body.id_kategori),
                harga_beli: Number(body.harga_beli || 0),
                harga_jual: Number(body.harga_jual || 0),
                stok: Number(body.stok || 0)
            };

            if (!getKategori().some(k => k.id_kategori === item.id_kategori)) {
                return demoError('Kategori tidak ditemukan');
            }

            if (item.harga_beli < 0 || item.harga_jual < 0 || item.stok < 0) {
                return demoError('Harga dan stok tidak boleh negatif');
            }

            data.push(item);
            saveDemoData(DEMO_STORAGE.produk, data);

            return { success: true, data: item };
        }
    }

    const produkMatch = path.match(/^\/produk\/(\d+)$/);

    if (produkMatch) {
        const id = Number(produkMatch[1]);
        let data = getProduk();
        const item = cariProduk(id, data);

        if (method === 'GET') {
            return item || null;
        }

        if (method === 'PUT') {
            if (!item) return demoError('Produk tidak ditemukan');

            const idKategori = Number(body.id_kategori);

            if (!getKategori().some(k => k.id_kategori === idKategori)) {
                return demoError('Kategori tidak ditemukan');
            }

            Object.assign(item, {
                id_kategori: idKategori,
                kode_produk: body.kode_produk || item.kode_produk,
                nama_produk: String(body.nama_produk || '').trim(),
                harga_beli: Number(body.harga_beli),
                harga_jual: Number(body.harga_jual),
                stok: Number(body.stok)
            });

            if (!item.nama_produk || item.harga_beli < 0 ||
                item.harga_jual < 0 || item.stok < 0) {
                return demoError('Data produk tidak valid');
            }

            saveDemoData(DEMO_STORAGE.produk, data);

            return { success: true, message: 'Produk berhasil diperbarui' };
        }

        if (method === 'DELETE') {
            if (!item) return demoError('Produk tidak ditemukan');

            const dipakaiTransaksi = getTransaksi().some(tr =>
                (tr.detail || []).some(d => Number(d.id_produk) === id)
            );

            const dipakaiPembelian = getPembelian().some(pb =>
                (pb.detail || []).some(d => Number(d.id_produk) === id)
            );

            if (dipakaiTransaksi || dipakaiPembelian) {
                return demoError('Produk sudah memiliki riwayat transaksi atau pembelian');
            }

            data = data.filter(p => p.id_produk !== id);
            saveDemoData(DEMO_STORAGE.produk, data);

            return { success: true, message: 'Produk berhasil dihapus' };
        }
    }

    // =================================================
    // SUPPLIER
    // =================================================

    if (path === '/supplier' && method === 'GET') {
        return getSupplier();
    }

    // =================================================
    // TRANSAKSI PENJUALAN
    // =================================================

    if (path === '/transaksi') {
        let data = getTransaksi();

        if (method === 'GET') {
            return data.map(item => ({
                ...item,
                id_penjualan: item.id_penjualan,
                total_item: item.total_item || hitungTotalItem(item.detail),
                total_harga: Number(item.total_harga || 0)
            }));
        }

        if (method === 'POST') {
            const items = body.items || [];

            if (!items.length) return demoError('Keranjang masih kosong');

            const total = Number(body.total_harga || 0);
            const bayar = Number(body.bayar || 0);

            if (total <= 0 || bayar < total) {
                return demoError('Pembayaran tidak mencukupi');
            }

            const stokResult = tambahStok(items, -1);

            if (!stokResult.success) return stokResult;

            const produk = getProduk();
            const detail = buatDetail(items, produk);

            const item = {
                id_penjualan: nextId(data, 'id_penjualan'),
                tanggal: formatTanggalISO(),
                created_at: formatTanggalISO(),
                detail,
                total_item: hitungTotalItem(items),
                total_harga: total,
                bayar,
                kembalian: bayar - total
            };

            data.push(item);
            saveDemoData(DEMO_STORAGE.transaksi, data);

            return {
                success: true,
                message: 'Transaksi berhasil disimpan',
                kembalian: item.kembalian,
                data: item
            };
        }
    }

    const transaksiMatch = path.match(/^\/transaksi\/(\d+)$/);

    if (transaksiMatch) {
        const id = Number(transaksiMatch[1]);
        let data = getTransaksi();

        const item = data.find(tr =>
            Number(tr.id_penjualan) === id
        );

        if (method === 'GET') {
            return item || null;
        }

        if (method === 'DELETE') {
            if (!item) return demoError('Transaksi tidak ditemukan');

            const produk = getProduk();

            (item.detail || []).forEach(detail => {
                const p = cariProduk(detail.id_produk, produk);

                if (p) p.stok += Number(detail.jumlah || 0);
            });

            simpanProduk(produk);

            data = data.filter(tr =>
                Number(tr.id_penjualan) !== id
            );

            saveDemoData(DEMO_STORAGE.transaksi, data);

            return {
                success: true,
                message: 'Transaksi dihapus dan stok dikembalikan'
            };
        }
    }

    // =================================================
    // PEMBELIAN
    // =================================================

    if (path === '/pembelian') {
        let data = getPembelian();

        if (method === 'GET') {
            return data.map(item => ({
                ...item,
                total_item: item.total_item || hitungTotalItem(item.detail)
            }));
        }

        if (method === 'POST') {
            const items = body.items || [];
            const idSupplier = Number(body.id_supplier);
            const total = Number(body.total_harga || 0);

            if (!items.length) return demoError('Keranjang pembelian kosong');

            if (!getSupplier().some(s => s.id_supplier === idSupplier)) {
                return demoError('Supplier tidak ditemukan');
            }

            if (total <= 0) return demoError('Total pembelian tidak valid');

            const stokResult = tambahStok(items, 1);

            if (!stokResult.success) return stokResult;

            const produk = getProduk();
            const detail = (items || []).map(item => {
                const p = cariProduk(item.id_produk, produk);

                return {
                    id_produk: Number(item.id_produk),
                    nama_produk: p?.nama_produk || '-',
                    jumlah: Number(item.jumlah || 0),
                    subtotal: Number(item.subtotal || 0)
                };
            });

            const supplier = getSupplier().find(s =>
                s.id_supplier === idSupplier
            );

            const item = {
                id_pembelian: nextId(data, 'id_pembelian'),
                tanggal: formatTanggalISO(),
                created_at: formatTanggalISO(),
                id_supplier: idSupplier,
                nama_supplier: supplier?.nama || '-',
                detail,
                total_item: hitungTotalItem(items),
                total_harga: total
            };

            data.push(item);
            saveDemoData(DEMO_STORAGE.pembelian, data);

            return {
                success: true,
                message: 'Pembelian berhasil disimpan',
                data: item
            };
        }
    }

    const pembelianMatch = path.match(/^\/pembelian\/(\d+)$/);

    if (pembelianMatch) {
        const id = Number(pembelianMatch[1]);
        let data = getPembelian();

        const item = data.find(pb =>
            Number(pb.id_pembelian) === id
        );

        if (method === 'GET') {
            return item || null;
        }

        if (method === 'DELETE') {
            if (!item) return demoError('Pembelian tidak ditemukan');

            const produk = getProduk();

            for (const detail of item.detail || []) {
                const p = cariProduk(detail.id_produk, produk);

                if (!p || p.stok < Number(detail.jumlah || 0)) {
                    return demoError(
                        'Pembelian tidak dapat dihapus karena stok sudah terpakai'
                    );
                }
            }

            (item.detail || []).forEach(detail => {
                const p = cariProduk(detail.id_produk, produk);

                if (p) p.stok -= Number(detail.jumlah || 0);
            });

            simpanProduk(produk);

            data = data.filter(pb =>
                Number(pb.id_pembelian) !== id
            );

            saveDemoData(DEMO_STORAGE.pembelian, data);

            return {
                success: true,
                message: 'Pembelian berhasil dihapus dan stok disesuaikan'
            };
        }
    }

    // =================================================
    // LAPORAN KEUANGAN GABUNGAN
    // =================================================

    if (path === '/laporan/gabungan') {
        const awal = url.searchParams.get('start_date');
        const akhir = url.searchParams.get('end_date');

        const transaksi = getTransaksi();
        const pembelian = getPembelian();

        let laporan = [];

        transaksi.forEach(item => {
            laporan.push({
                tanggal: item.tanggal || item.created_at,
                jenis: 'Penjualan',
                id_referensi: item.id_penjualan,
                keterangan: `Penjualan #${item.id_penjualan}`,
                pemasukan: Number(item.total_harga || 0),
                pengeluaran: 0
            });
        });

        pembelian.forEach(item => {
            laporan.push({
                tanggal: item.tanggal || item.created_at,
                jenis: 'Pembelian',
                id_referensi: item.id_pembelian,
                keterangan: `Pembelian dari ${item.nama_supplier || 'Supplier'}`,
                pemasukan: 0,
                pengeluaran: Number(item.total_harga || 0)
            });
        });

        laporan = laporan.filter(item => {
            const tanggal = String(item.tanggal || '').slice(0, 10);

            if (awal && tanggal < awal) return false;
            if (akhir && tanggal > akhir) return false;

            return true;
        });

        laporan.sort((a, b) =>
            new Date(a.tanggal) - new Date(b.tanggal)
        );

        let saldo = 0;

        laporan = laporan.map(item => {
            saldo += Number(item.pemasukan) - Number(item.pengeluaran);

            return {
                ...item,
                saldo
            };
        });

        const totalPemasukan = laporan.reduce(
            (total, item) => total + item.pemasukan, 0
        );

        const totalPengeluaran = laporan.reduce(
            (total, item) => total + item.pengeluaran, 0
        );

        return {
            laporan,
            summary: {
                total_pemasukan: totalPemasukan,
                total_pengeluaran: totalPengeluaran,
                saldo_akhir: saldo
            }
        };
    }

    // =================================================
    // ENDPOINT TIDAK DIKENAL
    // =================================================

    console.warn('Endpoint demo belum tersedia:', endpoint);

    return demoError('Fitur ini belum tersedia dalam mode demo');
}
