const router = require('express').Router();
const { query } = require('../db');
const { v4: uuidv4 } = require('uuid');

router.get('/:token', async (req, res) => {
  try {
    const trip = await query('SELECT * FROM trips WHERE share_token=$1 AND is_public=true', [req.params.token]);
    if (!trip.rows[0]) return res.status(404).json({ error: 'Trip not found or not public' });
    const stops = await query(
      `SELECT s.*, c.name AS city_name, c.country, c.cover_image, c.cost_index, c.popularity_score
       FROM stops s JOIN cities c ON c.id=s.city_id WHERE s.trip_id=$1 ORDER BY s.order_index`,
      [trip.rows[0].id]
    );
    const stopsWithActs = await Promise.all(stops.rows.map(async (stop) => {
      const acts = await query(
        `SELECT sa.*, a.name, a.type, a.cost, a.duration_minutes, a.description
         FROM stop_activities sa JOIN activities a ON a.id=sa.activity_id WHERE sa.stop_id=$1`,
        [stop.id]
      );
      return { ...stop, activities: acts.rows };
    }));
    res.json({ ...trip.rows[0], stops: stopsWithActs });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/:token/clone', require('../middleware/auth').auth, async (req, res) => {
  try {
    const source = await query('SELECT * FROM trips WHERE share_token=$1 AND is_public=true', [req.params.token]);
    if (!source.rows[0]) return res.status(404).json({ error: 'Trip not found' });
    const t = source.rows[0];
    const tripId = uuidv4();
    const shareToken = uuidv4();
    await query(
      `INSERT INTO trips (id, user_id, name, description, cover_photo, start_date, end_date, share_token)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [tripId, req.user.id, `Copy of ${t.name}`, t.description, t.cover_photo, t.start_date, t.end_date, shareToken]
    );
    const stops = await query('SELECT * FROM stops WHERE trip_id=$1 ORDER BY order_index', [t.id]);
    for (const stop of stops.rows) {
      const newStopId = uuidv4();
      await query(
        'INSERT INTO stops (id, trip_id, city_id, order_index, start_date, end_date) VALUES ($1,$2,$3,$4,$5,$6)',
        [newStopId, tripId, stop.city_id, stop.order_index, stop.start_date, stop.end_date]
      );
      const acts = await query('SELECT * FROM stop_activities WHERE stop_id=$1', [stop.id]);
      for (const act of acts.rows) {
        await query('INSERT INTO stop_activities (stop_id,activity_id,scheduled_time,notes) VALUES ($1,$2,$3,$4)',
          [newStopId, act.activity_id, act.scheduled_time, act.notes]);
      }
    }
    res.status(201).json(newTrip.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
