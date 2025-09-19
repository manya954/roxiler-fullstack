// src/controllers/auth.controller.js
const db = require('../db');
const bcrypt = require('bcrypt');
const { sign } = require('../auth/jwt');

const SALT_ROUNDS = 10;

async function signup(req, res) {
  const { name, email, address = '', password } = req.body;
  // simple server-side validations (front end should also validate)
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

  const pwHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1,$2,$3,$4,'normal_user') RETURNING id, name, email, role`,
      [name, email.toLowerCase(), pwHash, address]
    );
    const user = result.rows[0];
    const token = sign({ id: user.id, role: user.role, email: user.email, name: user.name });
    res.json({ user, token });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  const result = await db.query('SELECT id, name, email, password_hash, role FROM users WHERE email = $1', [email.toLowerCase()]);
  if (result.rowCount === 0) return res.status(401).json({ error: 'Invalid credentials' });
  const user = result.rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = sign({ id: user.id, role: user.role, email: user.email, name: user.name });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
}

module.exports = { signup, login };
