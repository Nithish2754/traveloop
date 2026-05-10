const router = require('express').Router();
const { query } = require('../db');
const { auth } = require('../middleware/auth');

router.get('/me', auth, async (req, res) => res.json({ user: req.user }));

router.put('/me', auth, async (req, res) => {
  try {
    const { name, email, profile_photo, language_pref } = req.body;
    await query(
      `UPDATE users SET name=$1, email=$2, profile_photo=$3, language_pref=$4
       WHERE id=$5`,
      [name, email, profile_photo, language_pref, req.user.id]
    );
    const updated = await query('SELECT id,name,email,profile_photo,language_pref,created_at FROM users WHERE id=$1', [req.user.id]);
    res.json(updated.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/me', auth, async (req, res) => {
  try {
    await query('DELETE FROM users WHERE id=$1', [req.user.id]);
    res.json({ message: 'Account deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
