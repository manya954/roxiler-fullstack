// src/controllers/rating.controller.js
const db = require('../db');

// Submit or update rating
async function submitRating(req, res) {
  const userId = req.user.id;
  const { store_id, rating } = req.body;
  if (!store_id || !rating) return res.status(400).json({ error: 'Missing' });
  const r = parseInt(rating);
  if (isNaN(r) || r < 1 || r > 5) return res.status(400).json({ error: 'Rating must be 1-5' });
  // Upsert pattern: try insert, on conflict update
  const query = `
    INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,$3)
    ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating, updated_at = now()
    RETURNING *`;
  const result = await db.query(query, [userId, store_id, r]);
  res.json(result.rows[0]);
}

// Get ratings for store owner (only their store)
async function ratingsForOwner(req, res) {
  const ownerId = req.user.id;
  // find stores owned by this owner
  const stores = await db.query('SELECT id, name FROM stores WHERE owner_id = $1', [ownerId]);
  if (stores.rowCount === 0) return res.json({ stores: [], ratings: [] });
  const storeIds = stores.rows.map(s => s.id);
  const ratings = await db.query(
    `SELECT r.*, u.name as user_name, s.name as store_name
     FROM ratings r
     JOIN users u ON u.id = r.user_id
     JOIN stores s ON s.id = r.store_id
     WHERE r.store_id = ANY($1::uuid[])
     ORDER BY r.created_at DESC`,
    [storeIds]
  );
  // Also return average per store
  const avg = await db.query(
    `SELECT store_id, ROUND(AVG(rating)::numeric,2) as avg_rating FROM ratings WHERE store_id = ANY($1::uuid[]) GROUP BY store_id`,
    [storeIds]
  );
  res.json({ stores: stores.rows, ratings: ratings.rows, averages: avg.rows });
}

module.exports = { submitRating, ratingsForOwner };
