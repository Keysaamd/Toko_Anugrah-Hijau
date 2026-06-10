const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.me);

// TAMBAHKAN INI UNTUK TEST
router.post('/test', (req, res) => {
    console.log('Test endpoint dipanggil');
    console.log('Body:', req.body);
    res.json({ message: 'Test berhasil!', body: req.body });
});

module.exports = router;