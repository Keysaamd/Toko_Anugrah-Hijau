const express = require('express');
const router = express.Router();
const kategoriController = require('../controllers/kategoriController');
const authMiddleware = require('../middleware/auth');
const levelCheck = require('../middleware/levelCheck');

router.get('/', authMiddleware, kategoriController.getAllKategori);

router.post('/', authMiddleware, levelCheck('admin'), kategoriController.createKategori);
router.put('/:id', authMiddleware, levelCheck('admin'), kategoriController.updateKategori);
router.delete('/:id', authMiddleware, levelCheck('admin'), kategoriController.deleteKategori);

module.exports = router;