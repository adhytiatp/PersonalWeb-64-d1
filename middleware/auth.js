const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../config/database');

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // 1. Validasi kosong
  if (!email || !password) {
    req.session.message = {
      type: 'danger',
      text: 'Email dan password wajib diisi',
    };
    return res.redirect('/login');
  }

  // 2. Cari user
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

  // 3. User tidak ditemukan
  if (result.rows.length === 0) {
    req.session.message = {
      type: 'danger',
      text: 'Akun tidak ditemukan',
    };
    return res.redirect('/login');
  }

  const user = result.rows[0];

  // 4. Cek password
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    req.session.message = {
      type: 'danger',
      text: 'Password salah',
    };
    return res.redirect('/login');
  }

  // 5. Login berhasil
  req.session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
  };

  res.redirect('/');
});

module.exports = router;
