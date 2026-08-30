const pool = require('../config/db');
const { isPositiveInteger } = require('../utils/validators');

// Requester submits a parcel request against a deliverer's trip
async function createRequest(req, res, next) {
  try {
    const { trip_id, parcel_details, tracking_id, locker_shop_info } = req.body;
    if (!trip_id || !parcel_details) {
      return res.status(400).json({ error: 'trip_id and parcel_details are required' });
    }
    if (!isPositiveInteger(trip_id)) {
      return res.status(400).json({ error: 'trip_id must be a positive integer' });
    }

    const tripResult = await pool.query('SELECT * FROM trips WHERE trip_id = $1', [trip_id]);
    if (tripResult.rows.length === 0) return res.status(404).json({ error: 'Trip not found' });
    const trip = tripResult.rows[0];

    if (trip.status !== 'Active') {
      return res.status(400).json({ error: `Cannot request on a trip with status "${trip.status}"` });
    }
    if (trip.user_id === req.user.user_id) {
      return res.status(400).json({ error: 'You cannot request your own trip' });
    }
    if (trip.available_capacity <= 0) {
      return res.status(400).json({ error: 'This trip has no remaining capacity' });
    }

    const result = await pool.query(
      `INSERT INTO parcel_requests (trip_id, requester_id, parcel_details, tracking_id, locker_shop_info)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [trip_id, req.user.user_id, parcel_details, tracking_id || null, locker_shop_info || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

// Requests the logged-in user submitted as a requester
async function myOutgoingRequests(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT pr.*, t.pickup_location, t.trip_date, t.time_slot, u.full_name AS deliverer_name
       FROM parcel_requests pr
       JOIN trips t ON pr.trip_id = t.trip_id
       JOIN users u ON t.user_id = u.user_id
       WHERE pr.requester_id = $1
       ORDER BY pr.request_date DESC`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

// Requests coming in on trips the logged-in user (deliverer) created
async function incomingRequests(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT pr.*, t.pickup_location, t.trip_date, t.time_slot, u.full_name AS requester_name, u.hostel_block, u.room_number
       FROM parcel_requests pr
       JOIN trips t ON pr.trip_id = t.trip_id
       JOIN users u ON pr.requester_id = u.user_id
       WHERE t.user_id = $1
       ORDER BY pr.request_date DESC`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

// Only the requester who filed it or the deliverer whose trip it's on can view a request.
async function getRequestById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT pr.*, t.pickup_location, t.trip_date, t.time_slot, t.user_id AS deliverer_id
       FROM parcel_requests pr JOIN trips t ON pr.trip_id = t.trip_id
       WHERE pr.request_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Request not found' });

    const request = result.rows[0];
    if (req.user.user_id !== request.requester_id && req.user.user_id !== request.deliverer_id) {
      return res.status(403).json({ error: 'Not authorized to view this request' });
    }

    res.json(request);
  } catch (err) {
    next(err);
  }
}

// Deliverer accepts a pending request -> also decrements trip capacity, creates Transaction record
async function acceptRequest(req, res, next) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const reqResult = await client.query(
      `SELECT pr.*, t.user_id AS deliverer_id, t.available_capacity, t.trip_id
       FROM parcel_requests pr JOIN trips t ON pr.trip_id = t.trip_id
       WHERE pr.request_id = $1 FOR UPDATE`,
      [req.params.id]
    );
    if (reqResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }
    const request = reqResult.rows[0];

    if (request.deliverer_id !== req.user.user_id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Only the trip owner (deliverer) can accept this request' });
    }
    if (request.delivery_status !== 'Pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: `Request already "${request.delivery_status}"` });
    }
    if (request.available_capacity <= 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'No remaining capacity on this trip' });
    }

    const updated = await client.query(
      `UPDATE parcel_requests SET delivery_status = 'Accepted' WHERE request_id = $1 RETURNING *`,
      [req.params.id]
    );

    await client.query(
      `UPDATE trips SET available_capacity = available_capacity - 1 WHERE trip_id = $1`,
      [request.trip_id]
    );

    // Create the 1:1 Transaction record now that the request is accepted
    await client.query(
      `INSERT INTO transactions (request_id, delivery_fee) VALUES ($1, $2)
       ON CONFLICT (request_id) DO NOTHING`,
      [req.params.id, 40.00]
    );

    await client.query('COMMIT');
    res.json(updated.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

async function rejectRequest(req, res, next) {
  try {
    const reqResult = await pool.query(
      `SELECT pr.*, t.user_id AS deliverer_id FROM parcel_requests pr
       JOIN trips t ON pr.trip_id = t.trip_id WHERE pr.request_id = $1`,
      [req.params.id]
    );
    if (reqResult.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const request = reqResult.rows[0];

    if (request.deliverer_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the trip owner (deliverer) can reject this request' });
    }
    if (request.delivery_status !== 'Pending') {
      return res.status(400).json({ error: `Request already "${request.delivery_status}"` });
    }

    const result = await pool.query(
      `UPDATE parcel_requests SET delivery_status = 'Rejected' WHERE request_id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

// Deliverer updates status along Accepted -> In Transit -> (Delivered happens via OTP verification)
async function updateStatus(req, res, next) {
  try {
    const { delivery_status } = req.body;
    const allowed = ['In Transit'];
    if (!allowed.includes(delivery_status)) {
      return res.status(400).json({ error: `delivery_status must be one of: ${allowed.join(', ')}` });
    }

    const reqResult = await pool.query(
      `SELECT pr.*, t.user_id AS deliverer_id FROM parcel_requests pr
       JOIN trips t ON pr.trip_id = t.trip_id WHERE pr.request_id = $1`,
      [req.params.id]
    );
    if (reqResult.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const request = reqResult.rows[0];

    if (request.deliverer_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the trip owner (deliverer) can update status' });
    }
    if (request.delivery_status !== 'Accepted') {
      return res.status(400).json({ error: 'Request must be "Accepted" before moving to "In Transit"' });
    }

    const result = await pool.query(
      `UPDATE parcel_requests SET delivery_status = $1 WHERE request_id = $2 RETURNING *`,
      [delivery_status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createRequest, myOutgoingRequests, incomingRequests, getRequestById,
  acceptRequest, rejectRequest, updateStatus
};
