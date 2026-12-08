const db = require('../config/database');

exports.getDashboard = async (req, res) => {
    try {
        // Total Produk
        const [totalProduk] = await db.execute('SELECT COUNT(*) as total FROM produk');
        
        // Transaksi Hari Ini
        const [transaksiHariIni] = await db.execute(`
            SELECT COUNT(*) as total, COALESCE(SUM(total_harga), 0) as pendapatan 
            FROM penjualan 
            WHERE DATE(created_at) = CURDATE()
        `);
        
        // Cek level user
        const isAdmin = req.user.level === 'admin';
        
        let response = {
            total_produk: totalProduk[0].total,
            transaksi_hari_ini: transaksiHariIni[0].total,
            pendapatan_hari_ini: transaksiHariIni[0].pendapatan
        };
        
        // Jika admin, tambahkan pengeluaran
        if (isAdmin) {
            const [pengeluaranHariIni] = await db.execute(`
                SELECT 
                    COALESCE(SUM(total_harga), 0) as total_pembelian,
                    COALESCE(SUM(nominal), 0) as total_pengeluaran,
                    (COALESCE(SUM(total_harga), 0) + COALESCE(SUM(nominal), 0)) as total_semua
                FROM (
                    SELECT total_harga, 0 as nominal, created_at FROM pembelian
                    UNION ALL
                    SELECT 0 as total_harga, nominal, created_at FROM pengeluaran
                ) as semua_pengeluaran
                WHERE DATE(created_at) = CURDATE()
            `);
            response.pengeluaran_hari_ini = pengeluaranHariIni[0].total_semua;
        }
        
        res.json(response);
        
    } catch (error) {
        console.error('Error dashboard:', error);
        res.status(500).json({ message: error.message });
    }
};