// src/controllers/store.controller.js
const db = require('../db');

// Get store list for normal users (with user's submitted rating if any)
async function listStoresForUser(req, res) {
  const userId = req.user ? req.user.id : null;
  const { q = '', sortField = 'name', sortDir = 'asc', limit = 50, offset = 0 } = req.query;
  // only search by name and address per spec
  const like = `%${q.toLowerCase()}%`;
  const allowedSort = ['name', 'address', 'avg_rating'];
  const sf = allowedSort.includes(sortField) ? sortField : 'name';
  const sd = sortDir.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  const query = `
    SELECT s.id, s.name, s.address, COALESCE(avg_stats.avg_rating,0) as overall_rating,
           ur.rating as user_rating
    FROM stores s
    LEFT JOIN (
      SELECT store_id, ROUND(AVG(rating)::numeric,2) as avg_rating
      FROM ratings GROUP BY store_id
    ) avg_stats ON avg_stats.store_id = s.id
    LEFT JOIN (
      SELECT store_id, rating FROM ratings WHERE user_id = $1
    ) ur ON ur.store_id = s.id
    WHERE lower(s.name) LIKE $2 OR lower(s.address) LIKE $2
    ORDER BY ${sf} ${sd}
    LIMIT $3 OFFSET $4
  `;
  const result = await db.query(query, [userId, like, limit, offset]);
  res.json({ data: result.rows });
}

// Get single store details
async function getStore(req, res) {
  const { id } = req.params;
  const result = await db.query(
    `SELECT s.*, COALESCE(avg_stats.avg_rating,0) as avg_rating, COALESCE(avg_stats.rating_count,0) as rating_count
     FROM stores s
     LEFT JOIN (
      SELECT store_id, ROUND(AVG(rating)::numeric,2) as avg_rating, COUNT(*) as rating_count
      FROM ratings GROUP BY store_id
     ) avg_stats ON avg_stats.store_id = s.id
     WHERE s.id = $1`,
    [id]
  );
  if (result.rowCount === 0) return res.status(404).json({ error: 'Store not found' });
  res.json(result.rows[0]);
}

module.exports = { listStoresForUser, getStore };
