const router = require('express').Router();
const { query } = require('../db');
const { adminAuth } = require('../middleware/auth');

router.get('/stats', adminAuth, async (req, res) => {
  try {
    const users = await query('SELECT COUNT(*) FROM users');
    const trips = await query('SELECT COUNT(*) FROM trips');
    const cities = await query('SELECT name, country, popularity_score FROM cities ORDER BY popularity_score DESC LIMIT 5');
    const recent = await query(
      'SELECT id, name, email, created_at FROM users ORDER BY created_at DESC LIMIT 20'
    );
    const tripsByDay = await query(
      `SELECT DATE(created_at) AS day, COUNT(*) AS count FROM trips
       WHERE created_at >= NOW() - INTERVAL '30 days' GROUP BY day ORDER BY day`
    );
    res.json({
      totalUsers: parseInt(users.rows[0].count),
      totalTrips: parseInt(trips.rows[0].count),
      popularCities: cities.rows,
      recentUsers: recent.rows,
      tripsByDay: tripsByDay.rows,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
