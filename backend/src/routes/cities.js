const router = require('express').Router();
const { query } = require('../db');
const { auth } = require('../middleware/auth');

// GET /api/cities?search=&country=&region=&limit=
router.get('/', async (req, res) => {
  try {
    const { search = '', country, region, limit = 20, offset = 0 } = req.query;
    let q = `SELECT * FROM cities WHERE 1=1`;
    const params = [];
    if (search) { params.push(`%${search}%`); q += ` AND (name LIKE $${params.length} OR country LIKE $${params.length})`; }
    if (country) { params.push(country); q += ` AND country = $${params.length}`; }
    if (region) { params.push(region); q += ` AND region = $${params.length}`; }
    params.push(parseInt(limit)); q += ` ORDER BY popularity_score DESC LIMIT $${params.length}`;
    params.push(parseInt(offset)); q += ` OFFSET $${params.length}`;
    const result = await query(q, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/cities/popular
router.get('/popular', async (req, res) => {
  try {
    const result = await query(`
      SELECT c.*, 
      (SELECT AVG(cost) FROM activities WHERE city_id = c.id) as avg_cost 
      FROM cities c 
      ORDER BY popularity_score DESC LIMIT 8
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/cities/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM cities WHERE id=$1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'City not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
