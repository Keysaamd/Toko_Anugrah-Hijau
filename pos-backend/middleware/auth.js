const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // Cek di headers dulu
    let token = req.header('Authorization')?.replace('Bearer ', '');
    
    // Kalau tidak ada, cek di query parameter (untuk PDF download)
    if (!token && req.query.token) {
        token = req.query.token;
    }
    
    if (!token) {
        return res.status(401).json({ message: 'Akses ditolak! Token tidak ditemukan.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token tidak valid!' });
    }
};