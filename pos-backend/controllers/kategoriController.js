const db = require('../config/database');

// GET semua kategori
exports.getAllKategori = async (req, res) => {
    try {
        const [kategori] = await db.execute('SELECT * FROM kategori ORDER BY id_kategori DESC');
        res.json(kategori);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST tambah kategori
exports.createKategori = async (req, res) => {
    const { nama_kategori } = req.body;
    try {
        const [result] = await db.execute(
            'INSERT INTO kategori (nama_kategori) VALUES (?)',
            [nama_kategori]
        );
        res.status(201).json({ message: 'Kategori berhasil ditambahkan', id_kategori: result.insertId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT update kategori
exports.updateKategori = async (req, res) => {
    const { nama_kategori } = req.body;
    try {
        await db.execute(
            'UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?',
            [nama_kategori, req.params.id]
        );
        res.json({ message: 'Kategori berhasil diupdate' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE hapus kategori
exports.deleteKategori = async (req, res) => {
    try {
        await db.execute('DELETE FROM kategori WHERE id_kategori = ?', [req.params.id]);
        res.json({ message: 'Kategori berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};