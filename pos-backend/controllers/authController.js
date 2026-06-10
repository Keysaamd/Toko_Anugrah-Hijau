const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const [users] = await db.execute('SELECT * FROM user WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ message: 'Email atau password salah!' });
        }
        
        const user = users[0];
        const isValid = await bcrypt.compare(password, user.password);
        
        if (!isValid) {
            return res.status(401).json({ message: 'Email atau password salah!' });
        }
        
        const token = jwt.sign(
            { id: user.id, name: user.name, email: user.email, level: user.level },
            process.env.JWT_SECRET
        );
        
        res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, level: user.level } });
        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.me = async (req, res) => {
    res.json({ message: 'OK' });
};