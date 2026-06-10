const db = require('../config/database');

exports.getDashboard = async (req, res) => {
    const [totalProduk] = await db.execute('SELECT COUNT(*) as total FROM produk');
    const [totalTransaksiHariIni] = await db.execute("SELECT COUNT(*) as total, SUM(total_harga) as pendapatan FROM penjualan WHERE DATE(created_at) = CURDATE()");
    const [produkTerlaris] = await db.execute(`
        SELECT p.nama_produk, SUM(pd.jumlah) as terjual 
        FROM penjualan_detail pd 
        JOIN produk p ON pd.id_produk = p.id_produk 
        GROUP BY pd.id_produk 
        ORDER BY terjual DESC 
        LIMIT 5
    `);
    
    res.json({
        total_produk: totalProduk[0].total,
        transaksi_hari_ini: totalTransaksiHariIni[0].total || 0,
        pendapatan_hari_ini: totalTransaksiHariIni[0].pendapatan || 0,
        produk_terlaris: produkTerlaris
    });
};