// src/controllers/admin.controller.js
const db = require('../db');
const bcrypt = require('bcrypt');
const SALT_ROUNDS = 10;

// Add a store (admin)
async function addStore(req, res) {
  const { name, email, address, owner_id } = req.body;
  const result = await db.query(
    `INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *`,
    [name, email, address, owner_id || null]
  );
  res.json(result.rows[0]);
}

// Add user (admin) - can create admin or normal or store_owner
async function addUser(req, res) {
  const { name, email, password, address = '', role = 'normal_user' } = req.body;
  const pwHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, address, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role, address`,
      [name, email.toLowerCase(), pwHash, address, role]
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// Dashboard counts
async function dashboardCounts(req, res) {
  const q = `
    SELECT
      (SELECT COUNT(*) FROM users) AS total_users,
      (SELECT COUNT(*) FROM stores) AS total_stores,
      (SELECT COUNT(*) FROM ratings) AS total_ratings
  `;
  const result = await db.query(q);
  res.json(result.rows[0]);
}

// List stores with optional filters and sorting (admin)
async function listStores(req, res) {
  // filters via query params: qname, qemail, qaddress, sortField, sortDir, limit, offset
  const { qname, qemail, qaddress, sortField = 'name', sortDir = 'asc', limit = 50, offset = 0 } = req.query;
  const wheres = [];
  const params = [];
  let idx = 1;
  if (qname) { wheres.push(`lower(s.name) LIKE $${idx++}`); params.push(`%${qname.toLowerCase()}%`); }
  if (qemail) { wheres.push(`lower(s.email) LIKE $${idx++}`); params.push(`%${qemail.toLowerCase()}%`); }
  if (qaddress) { wheres.push(`lower(s.address) LIKE $${idx++}`); params.push(`%${qaddress.toLowerCase()}%`); }
  const whereClause = wheres.length ? `WHERE ${wheres.join(' AND ')}` : '';
  // prevent SQL injection by validating sortField, sortDir
  const allowedSort = ['name','email','address','avg_rating','rating_count'];
  const sf = allowedSort.includes(sortField) ? sortField : 'name';
  const sd = sortDir.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  // join with aggregated ratings
  const query = `
    SELECT s.*, COALESCE(avg_stats.avg_rating, 0) AS avg_rating, COALESCE(avg_stats.rating_count,0) AS rating_count
    FROM stores s
    LEFT JOIN (
      SELECT store_id, ROUND(AVG(rating)::numeric,2) as avg_rating, COUNT(*) as rating_count
      FROM ratings GROUP BY store_id
    ) AS avg_stats ON avg_stats.store_id = s.id
    ${whereClause}
    ORDER BY ${sf} ${sd}
    LIMIT $${idx++} OFFSET $${idx++}
  `;
  params.push(limit, offset);
  const result = await db.query(query, params);
  res.json({ data: result.rows });
}

// List users (admin) with filters and role
async function listUsers(req, res) {
  const { qname, qemail, qaddress, qrole, sortField = 'name', sortDir = 'asc', limit = 50, offset = 0 } = req.query;
  const wheres = [];
  const params = []; let idx = 1;
  if (qname) { wheres.push(`lower(name) LIKE $${idx++}`); params.push(`%${qname.toLowerCase()}%`); }
  if (qemail) { wheres.push(`lower(email) LIKE $${idx++}`); params.push(`%${qemail.toLowerCase()}%`); }
  if (qaddress) { wheres.push(`lower(address) LIKE $${idx++}`); params.push(`%${qaddress.toLowerCase()}%`); }
  if (qrole) { wheres.push(`role = $${idx++}`); params.push(qrole); }
  const whereClause = wheres.length ? `WHERE ${wheres.join(' AND ')}` : '';
  const allowedSort = ['name','email','address','role'];
  const sf = allowedSort.includes(sortField) ? sortField : 'name';
  const sd = sortDir.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const query = `SELECT id, name, email, address, role FROM users ${whereClause} ORDER BY ${sf} ${sd} LIMIT $${idx++} OFFSET $${idx++}`;
  params.push(limit, offset);
  const result = await db.query(query, params);
  res.json({ data: result.rows });
}

module.exports = { addStore, addUser, dashboardCounts, listStores, listUsers };
