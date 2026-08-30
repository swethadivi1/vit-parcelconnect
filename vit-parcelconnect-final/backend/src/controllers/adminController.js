const pool = require('../config/db');

// All routes here sit behind authenticateAdmin, so req.admin is guaranteed
// to be a valid admin token, not a regular user's.

async function listUsers(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name, vit_email, hostel_block, room_number, phone_number, created_at
       FROM users ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function listTransactions(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT tx.*, pr.parcel_details, pr.delivery_status
       FROM transactions tx JOIN parcel_requests pr ON tx.request_id = pr.request_id
       ORDER BY tx.transaction_id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function listDisputes(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM disputes ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsers, listTransactions, listDisputes };
