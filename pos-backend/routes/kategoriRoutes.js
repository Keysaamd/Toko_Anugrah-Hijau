const express = require('express');
const router = express.Router();
const kategoriController = require('../controllers/kategoriController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);
router.get('/', kategoriController.getAllKategori);
router.post('/', kategoriController.createKategori);
router.put('/:id', kategoriController.updateKategori);
router.delete('/:id', kategoriController.deleteKategori);

module.exports = router;