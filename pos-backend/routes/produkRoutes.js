const express = require('express');
const router = express.Router();
const produkController = require('../controllers/produkController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', produkController.getAllProduk);
router.get('/cari', produkController.cariProduk);
router.get('/:id', produkController.getProdukById);
router.post('/', produkController.createProduk);
router.put('/:id', produkController.updateProduk);
router.delete('/:id', produkController.deleteProduk);

module.exports = router;