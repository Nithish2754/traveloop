const router = require('express').Router();
const { query } = require('../db');
const { v4: uuidv4 } = require('uuid');
const { auth } = require('../middleware/auth');

// GET /api/packing/:tripId
router.get('/:tripId', auth, async (req, res) => {
  try {
    const result = await query('SELECT * FROM packing_items WHERE trip_id=$1 ORDER BY category, name', [req.params.tripId]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/packing/:tripId
router.post('/:tripId', auth, async (req, res) => {
  try {
    const { name, category } = req.body;
    if (!name) return res.status(400).json({ error: 'Item name required' });
    const result = await query(
      'INSERT INTO packing_items (trip_id, name, category) VALUES ($1,$2,$3) RETURNING *',
      [req.params.tripId, name.trim(), category || 'other']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/packing/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const { is_packed, name, category } = req.body;
    await query(
      'UPDATE packing_items SET is_packed=COALESCE($1,is_packed), name=COALESCE($2,name), category=COALESCE($3,category) WHERE id=$4',
      [is_packed !== undefined ? is_packed : null, name, category, req.params.id]
    );
    const result = await query('SELECT * FROM packing_items WHERE id=$1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/packing/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await query('DELETE FROM packing_items WHERE id=$1', [req.params.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/packing/:tripId/reset
router.put('/:tripId/reset', auth, async (req, res) => {
  try {
    await query('UPDATE packing_items SET is_packed=false WHERE trip_id=$1', [req.params.tripId]);
    res.json({ message: 'All items unchecked' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
