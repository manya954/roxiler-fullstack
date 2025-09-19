// src/db.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // or specify user/password/host/port/db
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
