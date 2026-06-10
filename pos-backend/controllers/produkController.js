const db = require('../config/database');

// GET semua produk
exports.getAllProduk = async (req, res) => {
    try {
        const [produk] = await db.execute(`
            SELECT p.*, k.nama_kategori 
            FROM produk p 
            LEFT JOIN kategori k ON p.id_kategori = k.id_kategori 
            ORDER BY p.id_produk DESC
        `);
        res.json(produk);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET produk by id
exports.getProdukById = async (req, res) => {
    try {
        const [produk] = await db.execute('SELECT * FROM produk WHERE id_produk = ?', [req.params.id]);
        if (produk.length === 0) return res.status(404).json({ message: 'Produk tidak ditemukan' });
        res.json(produk[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST tambah produk
exports.createProduk = async (req, res) => {
    const { id_kategori, kode_produk, nama_produk, harga_beli, harga_jual, stok } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO produk (id_kategori, kode_produk, nama_produk, harga_beli, harga_jual, stok) VALUES (?, ?, ?, ?, ?, ?)',
            [id_kategori, kode_produk, nama_produk, harga_beli, harga_jual, stok || 0]
        );
        res.status(201).json({ message: 'Produk berhasil ditambahkan', id_produk: result.insertId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT update produk
exports.updateProduk = async (req, res) => {
    const { id_kategori, kode_produk, nama_produk, harga_beli, diskon, harga_jual, stok } = req.body;
    const photo = req.file ? req.file.filename : null;

    try {
        let query = `UPDATE produk SET id_kategori=?, kode_produk=?, nama_produk=?, harga_beli=?, diskon=?, harga_jual=?, stok=?`;
        let params = [id_kategori, kode_produk, nama_produk, harga_beli, diskon || 0, harga_jual, stok || 0];

        if (photo) {
            const [old] = await db.execute('SELECT photo FROM produk WHERE id_produk = ?', [req.params.id]);
            if (old[0]?.photo) {
                const oldPath = `./uploads/produk/${old[0].photo}`;
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            query += `, photo=?`;
            params.push(photo);
        }

        query += ` WHERE id_produk = ?`;
        params.push(req.params.id);

        await db.execute(query, params);
        res.json({ message: 'Produk berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE produk
exports.deleteProduk = async (req, res) => {
    try {
        await db.execute('DELETE FROM produk WHERE id_produk = ?', [req.params.id]);
        res.json({ message: 'Produk berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CARI produk (untuk transaksi)
exports.cariProduk = async (req, res) => {
    const search = req.query.q;
    try {
        const [produk] = await db.execute(
            'SELECT id_produk, kode_produk, nama_produk, harga_jual, stok FROM produk WHERE kode_produk = ? OR nama_produk LIKE ? LIMIT 10',
            [search, `%${search}%`]
        );
        res.json(produk);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};