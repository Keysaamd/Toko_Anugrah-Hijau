const db = require('../config/database');

exports.getAllSupplier = async (req, res) => {
    const [supplier] = await db.execute('SELECT * FROM supplier');
    res.json(supplier);
};

exports.createSupplier = async (req, res) => {
    const { nama, alamat, telepon } = req.body;
    const [result] = await db.execute('INSERT INTO supplier (nama, alamat, telepon) VALUES (?, ?, ?)', [nama, alamat, telepon]);
    res.status(201).json({ message: 'Supplier berhasil ditambahkan', id: result.insertId });
};

exports.updateSupplier = async (req, res) => {
    const { nama, alamat, telepon } = req.body;
    await db.execute('UPDATE supplier SET nama=?, alamat=?, telepon=? WHERE id_supplier=?', [nama, alamat, telepon, req.params.id]);
    res.json({ message: 'Supplier berhasil diupdate' });
};

exports.deleteSupplier = async (req, res) => {
    await db.execute('DELETE FROM supplier WHERE id_supplier = ?', [req.params.id]);
    res.json({ message: 'Supplier berhasil dihapus' });
};