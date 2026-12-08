module.exports = (levelRequired) => {
    return (req, res, next) => {
        // Cek apakah user sudah login
        if (!req.user) {
            return res.status(401).json({ message: 'Silakan login terlebih dahulu!' });
        }

        // Cek level user
        if (req.user.level !== levelRequired && req.user.level !== 'admin') {
            return res.status(403).json({ message: 'Akses ditolak! Level tidak mencukupi.' });
        }

        next();
    };
};