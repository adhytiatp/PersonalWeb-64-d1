const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres', // ganti sesuai user pg
  host: 'localhost',
  database: 'b64-personal-web',
  password: 'killerji123', // ganti sesuai password
  port: 5432,
});

module.exports = pool;
