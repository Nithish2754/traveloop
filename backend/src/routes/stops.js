const router = require('express').Router();
const { query } = require('../db');
const { v4: uuidv4 } = require('uuid');
const { auth } = require('../middleware/auth');

// GET /api/stops/:tripId
router.get('/:tripId', auth, async (req, res) => {
  try {
    const stops = await query(
      `SELECT s.*, c.name AS city_name, c.country, c.region, c.cover_image, c.cost_index, c.popularity_score, c.description AS city_description
       FROM stops s JOIN cities c ON c.id = s.city_id
       WHERE s.trip_id = $1 ORDER BY s.order_index`,
      [req.params.tripId]
    );
    res.json(stops.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/stops
router.post('/', auth, async (req, res) => {
  try {
    const { trip_id, city_id, start_date, end_date } = req.body;
    // Verify trip ownership
    const trip = await query('SELECT id FROM trips WHERE id=$1 AND user_id=$2', [trip_id, req.user.id]);
    if (!trip.rows[0]) return res.status(403).json({ error: 'Access denied' });

    const countRes = await query('SELECT COUNT(*) FROM stops WHERE trip_id=$1', [trip_id]);
    const order_index = parseInt(countRes.rows[0].count);

    const stopId = uuidv4();
    await query(
      `INSERT INTO stops (id, trip_id, city_id, order_index, start_date, end_date) VALUES ($1,$2,$3,$4,$5,$6)`,
      [stopId, trip_id, city_id, order_index, start_date || null, end_date || null]
    );
    const result = await query(
      `SELECT s.*, c.name AS city_name, c.country, c.cover_image, c.cost_index
       FROM stops s JOIN cities c ON c.id = s.city_id
       WHERE s.id = $1`,
      [stopId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/stops/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const { start_date, end_date, order_index } = req.body;
    await query(
      `UPDATE stops SET start_date=$1, end_date=$2, order_index=COALESCE($3, order_index)
       WHERE id=$4`,
      [start_date || null, end_date || null, order_index, req.params.id]
    );
    const result = await query('SELECT * FROM stops WHERE id=$1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/stops/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await query('DELETE FROM stops WHERE id=$1', [req.params.id]);
    res.json({ message: 'Stop removed' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/stops/reorder - bulk reorder
router.put('/reorder/batch', auth, async (req, res) => {
  try {
    const { stops } = req.body; // [{id, order_index}]
    for (const stop of stops) {
      await query('UPDATE stops SET order_index=$1 WHERE id=$2', [stop.order_index, stop.id]);
    }
    res.json({ message: 'Reordered' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/stops/:stopId/activities
router.get('/:stopId/activities', auth, async (req, res) => {
  try {
    const result = await query(
      `SELECT sa.*, a.name, a.type, a.description, a.cost, a.duration_minutes, a.cover_image
       FROM stop_activities sa JOIN activities a ON a.id = sa.activity_id
       WHERE sa.stop_id = $1`,
      [req.params.stopId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/stops/:stopId/activities
router.post('/:stopId/activities', auth, async (req, res) => {
  try {
    const { activity_id, scheduled_time, notes } = req.body;
    const exists = await query('SELECT id FROM stop_activities WHERE stop_id=$1 AND activity_id=$2', [req.params.stopId, activity_id]);
    if (exists.rows[0]) return res.status(409).json({ error: 'Activity already added' });
    const saId = uuidv4();
    await query(
      `INSERT INTO stop_activities (id, stop_id, activity_id, scheduled_time, notes) VALUES ($1,$2,$3,$4,$5)`,
      [saId, req.params.stopId, activity_id, scheduled_time || null, notes || null]
    );
    const result = await query(
      `SELECT sa.*, a.name, a.type, a.cost, a.duration_minutes
       FROM stop_activities sa JOIN activities a ON a.id = sa.activity_id
       WHERE sa.id = $1`,
      [saId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/stops/activities/:saId
router.delete('/activities/:saId', auth, async (req, res) => {
  try {
    await query('DELETE FROM stop_activities WHERE id=$1', [req.params.saId]);
    res.json({ message: 'Activity removed' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
