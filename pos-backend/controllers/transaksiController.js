const db = require('../config/database');

// GET semua transaksi
exports.getAllTransaksi = async (req, res) => {
    try {
        const [transaksi] = await db.execute(`
            SELECT 
                p.id_penjualan,
                p.created_at as tanggal,
                p.total_item,
                p.total_harga,
                p.bayar,
                (p.bayar - p.total_harga) as kembalian
            FROM penjualan p
            ORDER BY p.id_penjualan DESC
        `);
        
        // Ambil detail untuk setiap transaksi
        for (let i = 0; i < transaksi.length; i++) {
            const [detail] = await db.execute(`
                SELECT pd.*, pr.nama_produk 
                FROM penjualan_detail pd
                JOIN produk pr ON pd.id_produk = pr.id_produk
                WHERE pd.id_penjualan = ?
            `, [transaksi[i].id_penjualan]);
            transaksi[i].detail = detail;
        }
        
        res.json(transaksi);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET transaksi by id
exports.getTransaksiById = async (req, res) => {
    try {
        const [transaksi] = await db.execute(
            'SELECT * FROM penjualan WHERE id_penjualan = ?',
            [req.params.id]
        );
        
        if (transaksi.length === 0) {
            return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
        }
        
        const [detail] = await db.execute(`
            SELECT pd.*, pr.nama_produk, pr.kode_produk 
            FROM penjualan_detail pd
            JOIN produk pr ON pd.id_produk = pr.id_produk
            WHERE pd.id_penjualan = ?
        `, [req.params.id]);
        
        transaksi[0].detail = detail;
        transaksi[0].kembalian = transaksi[0].bayar - transaksi[0].total_harga;
        
        res.json(transaksi[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST proses transaksi penjualan (DENGAN CEK STOK)
exports.prosesPenjualan = async (req, res) => {
    const { items, total_harga, bayar } = req.body;
    
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // ===== CEK STOK SEMUA PRODUK =====
        for (const item of items) {
            const [produk] = await connection.execute(
                'SELECT stok, nama_produk FROM produk WHERE id_produk = ?',
                [item.id_produk]
            );
            
            if (produk.length === 0) {
                await connection.rollback();
                return res.status(404).json({ 
                    success: false,
                    message: `Produk tidak ditemukan!` 
                });
            }
            
            if (produk[0].stok < item.jumlah) {
                await connection.rollback();
                return res.status(400).json({ 
                    success: false,
                    message: `Stok tidak mencukupi untuk produk "${produk[0].nama_produk}"! Stok tersisa: ${produk[0].stok}` 
                });
            }
        }
        
        // Insert ke tabel penjualan
        const [penjualan] = await connection.execute(
            'INSERT INTO penjualan (total_item, total_harga, bayar) VALUES (?, ?, ?)',
            [items.length, total_harga, bayar]
        );
        
        const id_penjualan = penjualan.insertId;
        
        // Insert detail penjualan dan update stok
        for (const item of items) {
            const [produk] = await connection.execute(
                'SELECT harga_beli FROM produk WHERE id_produk = ?',
                [item.id_produk]
            );
            const harga_beli = produk[0].harga_beli;
            
            await connection.execute(
                'INSERT INTO penjualan_detail (id_penjualan, id_produk, harga_beli, jumlah, subtotal) VALUES (?, ?, ?, ?, ?)',
                [id_penjualan, item.id_produk, harga_beli, item.jumlah, item.subtotal]
            );
            
            // Kurangi stok (sudah dipastikan cukup)
            await connection.execute(
                'UPDATE produk SET stok = stok - ? WHERE id_produk = ?',
                [item.jumlah, item.id_produk]
            );
        }
        
        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Transaksi berhasil!',
            id_penjualan: id_penjualan,
            kembalian: bayar - total_harga
        });
        
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// DELETE hapus transaksi
exports.deletePenjualan = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        // Ambil detail untuk mengembalikan stok
        const [detail] = await connection.execute(
            'SELECT id_produk, jumlah FROM penjualan_detail WHERE id_penjualan = ?',
            [req.params.id]
        );
        
        // Kembalikan stok
        for (const item of detail) {
            await connection.execute(
                'UPDATE produk SET stok = stok + ? WHERE id_produk = ?',
                [item.jumlah, item.id_produk]
            );
        }
        
        // Hapus detail penjualan
        await connection.execute('DELETE FROM penjualan_detail WHERE id_penjualan = ?', [req.params.id]);
        
        // Hapus header penjualan
        const [result] = await connection.execute('DELETE FROM penjualan WHERE id_penjualan = ?', [req.params.id]);
        
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
        }
        
        await connection.commit();
        res.json({ message: 'Transaksi berhasil dihapus' });
        
    } catch (error) {
        await connection.rollback();
        console.error('Error hapus transaksi:', error);
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};