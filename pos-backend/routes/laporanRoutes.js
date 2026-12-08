const express = require('express');
const router = express.Router();
const laporanController = require('../controllers/laporanController');
const authMiddleware = require('../middleware/auth');
const levelCheck = require('../middleware/levelCheck');

router.use(authMiddleware);
router.use(levelCheck('admin'));

// Laporan penjualan
router.get('/', laporanController.getLaporan);
router.get('/pdf', laporanController.exportPDF);

// Laporan gabungan (pendapatan + pengeluaran)
router.get('/gabungan', laporanController.getLaporanGabungan);
router.get('/gabungan/pdf', laporanController.exportPDFGabungan);

module.exports = router;