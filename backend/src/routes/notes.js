const router = require('express').Router();
const { query } = require('../db');
const { v4: uuidv4 } = require('uuid');
const { auth } = require('../middleware/auth');

router.get('/:tripId', auth, async (req, res) => {
  try {
    const result = await query(
      `SELECT n.*, c.name AS city_name FROM notes n
       LEFT JOIN stops s ON s.id = n.stop_id LEFT JOIN cities c ON c.id = s.city_id
       WHERE n.trip_id=$1 ORDER BY n.created_at DESC`,
      [req.params.tripId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/:tripId', auth, async (req, res) => {
  try {
    const { content, stop_id } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });
    const id = uuidv4();
    await query(
      'INSERT INTO notes (id, trip_id, stop_id, content) VALUES ($1,$2,$3,$4)',
      [id, req.params.tripId, stop_id || null, content]
    );
    const result = await query('SELECT * FROM notes WHERE id=$1', [id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', auth, async (req, res) => {
  try {
    await query(
      'UPDATE notes SET content=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2',
      [req.body.content, req.params.id]
    );
    const result = await query('SELECT * FROM notes WHERE id=$1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await query('DELETE FROM notes WHERE id=$1', [req.params.id]);
    res.json({ message: 'Note deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
