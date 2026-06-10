const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/transaksiController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', transaksiController.getAllTransaksi);
router.get('/:id', transaksiController.getTransaksiById);
router.post('/', transaksiController.prosesPenjualan);
router.delete('/:id', transaksiController.deletePenjualan);

module.exports = router;