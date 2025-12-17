const bcrypt = require('bcrypt');
const pool = require('../config/database');

// FORM REGISTER
exports.registerForm = (req, res) => {
  res.render('register');
};

// REGISTER
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)`,
    [name, email, hashedPassword]
  );

  res.redirect('/login');
};

// FORM LOGIN
exports.loginForm = (req, res) => {
  res.render('login');
};

// LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

  if (result.rows.length === 0) {
    return res.redirect('/login');
  }

  const user = result.rows[0];

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.redirect('/login');
  }

  // SESSION
  req.session.user = {
    id: user.id,
    email: user.email,
    name: user.name,
  };

  res.redirect('/home');
};

// LOGOUT
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
};
