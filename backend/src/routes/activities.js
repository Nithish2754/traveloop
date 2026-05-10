const router = require('express').Router();
const { query } = require('../db');

// GET /api/activities?city_id=&type=&min_cost=&max_cost=
router.get('/', async (req, res) => {
  try {
    const { city_id, type, min_cost, max_cost, limit = 50 } = req.query;
    let q = `SELECT * FROM activities WHERE 1=1`;
    const params = [];
    if (city_id) { params.push(city_id); q += ` AND city_id = $${params.length}`; }
    if (type) { params.push(type); q += ` AND type = $${params.length}`; }
    if (min_cost !== undefined) { params.push(parseFloat(min_cost)); q += ` AND cost >= $${params.length}`; }
    if (max_cost !== undefined) { params.push(parseFloat(max_cost)); q += ` AND cost <= $${params.length}`; }
    params.push(parseInt(limit)); q += ` ORDER BY cost ASC LIMIT $${params.length}`;
    const result = await query(q, params);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/activities/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM activities WHERE id=$1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Activity not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
