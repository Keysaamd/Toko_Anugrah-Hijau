const express = require('express');
const router = express.Router();
const produkController = require('../controllers/produkController');
const authMiddleware = require('../middleware/auth');
const levelCheck = require('../middleware/levelCheck');

router.use(authMiddleware);

router.get('/', produkController.getAllProduk);
router.get('/kategori/:id_kategori', produkController.getProdukByKategori);
router.get('/cari', produkController.cariProduk);
router.get('/cari-pembelian', produkController.cariProdukPembelian);
router.get('/:id', produkController.getProdukById);
router.post('/', levelCheck('admin'), produkController.createProduk);
router.put('/:id', levelCheck('admin'), produkController.updateProduk);
router.delete('/:id', levelCheck('admin'), produkController.deleteProduk);

module.exports = router;