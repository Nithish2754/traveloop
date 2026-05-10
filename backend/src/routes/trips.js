const router = require('express').Router();
const { query } = require('../db');
const { v4: uuidv4 } = require('uuid');
const { auth } = require('../middleware/auth');

// GET /api/trips - user's trips
router.get('/', auth, async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*, COUNT(DISTINCT s.id) AS stop_count
       FROM trips t LEFT JOIN stops s ON s.trip_id = t.id
       WHERE t.user_id = $1 GROUP BY t.id ORDER BY t.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/trips
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, cover_photo, start_date, end_date, is_public } = req.body;
    if (!name) return res.status(400).json({ error: 'Trip name is required' });
    const result = await query(
      `INSERT INTO trips (user_id, name, description, cover_photo, start_date, end_date, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [req.user.id, name, description, cover_photo, start_date || null, end_date || null, is_public || false]
    );
    // Create default budget
    await query('INSERT OR IGNORE INTO budgets (trip_id) VALUES ($1)', [result.lastID || result.rows[0]?.id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/trips/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await query('SELECT * FROM trips WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Trip not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/trips/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, cover_photo, start_date, end_date, is_public } = req.body;
    const result = await query(
      `UPDATE trips SET name=$1, description=$2, cover_photo=$3, start_date=$4, end_date=$5, is_public=$6
       WHERE id=$7 AND user_id=$8`,
      [name, description, cover_photo, start_date || null, end_date || null, is_public, req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Trip not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/trips/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await query('DELETE FROM trips WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Trip not found' });
    res.json({ message: 'Trip deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/trips/:id/full - trip with stops and activities
router.get('/:id/full', auth, async (req, res) => {
  try {
    const trip = await query('SELECT * FROM trips WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    if (!trip.rows[0]) return res.status(404).json({ error: 'Trip not found' });

    const stops = await query(
      `SELECT s.*, c.name AS city_name, c.country, c.region, c.cover_image, c.cost_index, c.popularity_score
       FROM stops s JOIN cities c ON c.id = s.city_id
       WHERE s.trip_id = $1 ORDER BY s.order_index`,
      [req.params.id]
    );

    const stopsWithActivities = await Promise.all(stops.rows.map(async (stop) => {
      const acts = await query(
        `SELECT sa.*, a.name, a.type, a.description, a.cost, a.duration_minutes, a.cover_image
         FROM stop_activities sa JOIN activities a ON a.id = sa.activity_id
         WHERE sa.stop_id = $1`,
        [stop.id]
      );
      return { ...stop, activities: acts.rows };
    }));

    res.json({ ...trip.rows[0], stops: stopsWithActivities });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
