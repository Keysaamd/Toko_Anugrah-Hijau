const express = require('express');
const router = express.Router();
const pembelianController = require('../controllers/pembelianController');
const authMiddleware = require('../middleware/auth');
const levelCheck = require('../middleware/levelCheck'); // sesuaikan nama file

router.use(authMiddleware);
router.use(levelCheck('admin'));

router.get('/', pembelianController.getAllPembelian);
router.get('/:id', pembelianController.getPembelianById);
router.post('/', pembelianController.prosesPembelian);
router.delete('/:id', pembelianController.deletePembelian);

module.exports = router;