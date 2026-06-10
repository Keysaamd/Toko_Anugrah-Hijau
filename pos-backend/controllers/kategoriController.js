const db = require('../config/database');

exports.getAllKategori = async (req, res) => {
    const [kategori] = await db.execute('SELECT * FROM kategori');
    res.json(kategori);
};

exports.createKategori = async (req, res) => {
    const { nama_kategori } = req.body;
    const [result] = await db.execute('INSERT INTO kategori (nama_kategori) VALUES (?)', [nama_kategori]);
    res.status(201).json({ message: 'Kategori berhasil ditambahkan', id: result.insertId });
};

exports.updateKategori = async (req, res) => {
    const { nama_kategori } = req.body;
    await db.execute('UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?', [nama_kategori, req.params.id]);
    res.json({ message: 'Kategori berhasil diupdate' });
};

exports.deleteKategori = async (req, res) => {
    await db.execute('DELETE FROM kategori WHERE id_kategori = ?', [req.params.id]);
    res.json({ message: 'Kategori berhasil dihapus' });
};