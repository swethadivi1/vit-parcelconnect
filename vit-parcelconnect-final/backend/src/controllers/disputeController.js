const pool = require('../config/db');
const { isPositiveInteger } = require('../utils/validators');

// Only the requester or the deliverer on a request may raise a dispute about it.
async function raiseDispute(req, res, next) {
  try {
    const { request_id, complaint_description } = req.body;
    if (!request_id || !complaint_description) {
      return res.status(400).json({ error: 'request_id and complaint_description are required' });
    }
    if (!isPositiveInteger(request_id)) {
      return res.status(400).json({ error: 'request_id must be a positive integer' });
    }

    const reqResult = await pool.query(
      `SELECT pr.requester_id, t.user_id AS deliverer_id
       FROM parcel_requests pr JOIN trips t ON pr.trip_id = t.trip_id
       WHERE pr.request_id = $1`,
      [request_id]
    );
    if (reqResult.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const { requester_id, deliverer_id } = reqResult.rows[0];

    if (req.user.user_id !== requester_id && req.user.user_id !== deliverer_id) {
      return res.status(403).json({ error: 'You are not a party to this request' });
    }

    const result = await pool.query(
      `INSERT INTO disputes (request_id, complaint_description) VALUES ($1, $2) RETURNING *`,
      [request_id, complaint_description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

// Visible only to the requester/deliverer on the underlying request, or an admin.
async function getDispute(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT d.*, pr.requester_id, t.user_id AS deliverer_id
       FROM disputes d
       JOIN parcel_requests pr ON d.request_id = pr.request_id
       JOIN trips t ON pr.trip_id = t.trip_id
       WHERE d.dispute_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Dispute not found' });

    const dispute = result.rows[0];
    if (req.user.user_id !== dispute.requester_id && req.user.user_id !== dispute.deliverer_id) {
      return res.status(403).json({ error: 'Not authorized to view this dispute' });
    }

    delete dispute.requester_id;
    delete dispute.deliverer_id;
    res.json(dispute);
  } catch (err) {
    next(err);
  }
}

// Admin-only. The acting admin's id comes from their verified token, never the
// request body, so one admin can't be attributed to another admin's action.
async function resolveDispute(req, res, next) {
  try {
    const { resolution_status } = req.body;
    const allowed = ['In Review', 'Resolved'];
    if (!resolution_status || !allowed.includes(resolution_status)) {
      return res.status(400).json({ error: `resolution_status must be one of: ${allowed.join(', ')}` });
    }
    const result = await pool.query(
      `UPDATE disputes SET resolution_status = $1, admin_id = $2
       WHERE dispute_id = $3 RETURNING *`,
      [resolution_status, req.admin.admin_id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Dispute not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = { raiseDispute, getDispute, resolveDispute };
