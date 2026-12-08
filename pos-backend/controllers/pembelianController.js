const db = require('../config/database');

// GET semua pembelian
exports.getAllPembelian = async (req, res) => {
    try {
        const [pembelian] = await db.execute(`
            SELECT 
                p.id_pembelian,
                p.created_at as tanggal,
                p.total_item,
                p.total_harga,
                s.nama as nama_supplier,
                p.id_supplier
            FROM pembelian p
            LEFT JOIN supplier s ON p.id_supplier = s.id_supplier
            ORDER BY p.id_pembelian DESC
        `);
        
        for (let i = 0; i < pembelian.length; i++) {
            const [detail] = await db.execute(`
                SELECT pd.*, pr.nama_produk 
                FROM pembelian_detail pd
                JOIN produk pr ON pd.id_produk = pr.id_produk
                WHERE pd.id_pembelian = ?
            `, [pembelian[i].id_pembelian]);
            pembelian[i].detail = detail;
        }
        
        res.json(pembelian);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET pembelian by id
exports.getPembelianById = async (req, res) => {
    try {
        const [pembelian] = await db.execute(`
            SELECT 
                p.*,
                s.nama as nama_supplier,
                s.alamat,
                s.telepon
            FROM pembelian p
            LEFT JOIN supplier s ON p.id_supplier = s.id_supplier
            WHERE p.id_pembelian = ?
        `, [req.params.id]);
        
        if (pembelian.length === 0) {
            return res.status(404).json({ message: 'Pembelian tidak ditemukan' });
        }
        
        const [detail] = await db.execute(`
            SELECT pd.*, pr.nama_produk, pr.kode_produk 
            FROM pembelian_detail pd
            JOIN produk pr ON pd.id_produk = pr.id_produk
            WHERE pd.id_pembelian = ?
        `, [req.params.id]);
        
        pembelian[0].detail = detail;
        res.json(pembelian[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST proses pembelian baru
exports.prosesPembelian = async (req, res) => {
    console.log('📦 Request body:', req.body);
    
    // Cek body kosong
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ 
            message: 'Request body kosong! Pastikan Content-Type: application/json' 
        });
    }
    
    const { id_supplier, items, total_harga } = req.body;
    
    if (!id_supplier) {
        return res.status(400).json({ message: 'Supplier wajib dipilih!' });
    }
    
    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'Minimal 1 produk harus ditambahkan!' });
    }
    
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const [pembelian] = await connection.execute(
            'INSERT INTO pembelian (id_supplier, total_item, total_harga) VALUES (?, ?, ?)',
            [id_supplier, items.length, total_harga]
        );
        
        const id_pembelian = pembelian.insertId;
        
        for (const item of items) {
            const [produk] = await connection.execute(
                'SELECT harga_beli FROM produk WHERE id_produk = ?',
                [item.id_produk]
            );
            
            const harga_beli = produk[0].harga_beli;
            
            await connection.execute(
                'INSERT INTO pembelian_detail (id_pembelian, id_produk, harga_beli, jumlah, subtotal) VALUES (?, ?, ?, ?, ?)',
                [id_pembelian, item.id_produk, harga_beli, item.jumlah, item.subtotal]
            );
            
            await connection.execute(
                'UPDATE produk SET stok = stok + ? WHERE id_produk = ?',
                [item.jumlah, item.id_produk]
            );
        }
        
        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Pembelian berhasil!',
            id_pembelian: id_pembelian
        });
        
    } catch (error) {
        await connection.rollback();
        console.error('Error pembelian:', error);
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// DELETE hapus pembelian
exports.deletePembelian = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        
        const [detail] = await connection.execute(
            'SELECT id_produk, jumlah FROM pembelian_detail WHERE id_pembelian = ?',
            [req.params.id]
        );
        
        for (const item of detail) {
            await connection.execute(
                'UPDATE produk SET stok = stok - ? WHERE id_produk = ?',
                [item.jumlah, item.id_produk]
            );
        }
        
        await connection.execute('DELETE FROM pembelian_detail WHERE id_pembelian = ?', [req.params.id]);
        
        const [result] = await connection.execute('DELETE FROM pembelian WHERE id_pembelian = ?', [req.params.id]);
        
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Pembelian tidak ditemukan' });
        }
        
        await connection.commit();
        res.json({ message: 'Pembelian berhasil dihapus' });
        
    } catch (error) {
        await connection.rollback();
        console.error('Error hapus pembelian:', error);
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};