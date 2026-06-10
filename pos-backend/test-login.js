const bcrypt = require('bcryptjs');

const passwordInput = 'kasir123';
const hashDariDatabase = '$2b$10$qcwp.JPC7WnPvAKnlponBuNqc3t0qN3QyndDko/ojLj9PaWmrCv/C';

console.log('Password input:', passwordInput);
console.log('Hash dari DB:', hashDariDatabase);

const isValid = bcrypt.compareSync(passwordInput, hashDariDatabase);
console.log('Password valid?', isValid);