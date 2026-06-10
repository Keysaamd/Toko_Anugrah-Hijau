const express = require('express');
const router = express.Router();
const laporanController = require('../controllers/laporanController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);
router.get('/', laporanController.getLaporan);
router.get('/pdf', laporanController.exportPDF);

module.exports = router;