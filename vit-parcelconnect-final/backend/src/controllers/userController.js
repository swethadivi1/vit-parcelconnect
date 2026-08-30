const pool = require('../config/db');

async function getMe(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name, vit_email, hostel_block, room_number, phone_number, created_at
       FROM users WHERE user_id = $1`,
      [req.user.user_id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const { full_name, hostel_block, room_number, phone_number } = req.body;
    const result = await pool.query(
      `UPDATE users SET full_name = COALESCE($1, full_name),
                         hostel_block = COALESCE($2, hostel_block),
                         room_number = COALESCE($3, room_number),
                         phone_number = COALESCE($4, phone_number)
       WHERE user_id = $5
       RETURNING user_id, full_name, vit_email, hostel_block, room_number, phone_number, created_at`,
      [full_name, hostel_block, room_number, phone_number, req.user.user_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe };
