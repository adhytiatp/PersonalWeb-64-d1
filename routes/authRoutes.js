const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const authController = require('../controller/authController');
const pool = require('../config/database');
const isGuest = require('../middleware/isGuest');

// GET LOGIN
router.get('/login', isGuest, (req, res) => {
  res.render('login', {
    message: req.session.message,
  });

  delete req.session.message;
});

// POST LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    req.session.message = {
      type: 'danger',
      text: 'Email dan password wajib diisi',
    };
    return res.redirect('/login');
  }

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

  if (result.rows.length === 0) {
    req.session.message = {
      type: 'danger',
      text: 'Akun tidak ditemukan',
    };
    return res.redirect('/login');
  }

  const user = result.rows[0];

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    req.session.message = {
      type: 'danger',
      text: 'Password salah',
    };
    return res.redirect('/login');
  }

  req.session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
  };

  res.redirect('/');
});

router.post('/login', authController.login);

router.get('/register', isGuest, authController.registerForm);
router.post('/register', authController.register);

router.post('/logout', authController.logout);

module.exports = router;
