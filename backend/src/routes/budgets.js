const router = require('express').Router();
const { query } = require('../db');
const { auth } = require('../middleware/auth');

// GET /api/budgets/:tripId
router.get('/:tripId', auth, async (req, res) => {
  try {
    const result = await query('SELECT * FROM budgets WHERE trip_id=$1', [req.params.tripId]);
    if (!result.rows[0]) {
      await query('INSERT INTO budgets (trip_id) VALUES ($1)', [req.params.tripId]);
      const created = await query('SELECT * FROM budgets WHERE trip_id=$1', [req.params.tripId]);
      return res.json(created.rows[0]);
    }
    // Calculate estimated from activities
    const est = await query(
      `SELECT COALESCE(SUM(a.cost),0) AS total_activity_cost
       FROM stops s JOIN stop_activities sa ON sa.stop_id = s.id
       JOIN activities a ON a.id = sa.activity_id
       WHERE s.trip_id = $1`,
      [req.params.tripId]
    );
    res.json({ ...result.rows[0], estimated_activity_cost: parseFloat(est.rows[0].total_activity_cost) });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/budgets/:tripId
router.put('/:tripId', auth, async (req, res) => {
  try {
    const { transport_budget, stay_budget, activity_budget, meals_budget, misc_budget } = req.body;
    await query(
      `INSERT INTO budgets (trip_id, transport_budget, stay_budget, activity_budget, meals_budget, misc_budget)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (trip_id) DO UPDATE SET
         transport_budget=$2, stay_budget=$3, activity_budget=$4, meals_budget=$5, misc_budget=$6`,
      [req.params.tripId, transport_budget||0, stay_budget||0, activity_budget||0, meals_budget||0, misc_budget||0]
    );
    const updated = await query('SELECT * FROM budgets WHERE trip_id=$1', [req.params.tripId]);
    res.json(updated.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
