const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_toko_bunga'
});

connection.connect((err) => {
    if (err) {
        console.log('❌ Gagal konek ke database:', err.message);
        return;
    }
    console.log('✅ Koneksi database BERHASIL!');
    
    // Coba query
    connection.query('SELECT email FROM user', (err, results) => {
        if (err) {
            console.log('❌ Query gagal:', err.message);
        } else {
            console.log('✅ Query berhasil!');
            console.log('Data user:', results);
        }
        connection.end();
    });
});