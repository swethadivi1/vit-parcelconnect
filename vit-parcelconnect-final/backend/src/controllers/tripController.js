const pool = require('../config/db');
const { isValidDateString, isPositiveInteger } = require('../utils/validators');

async function createTrip(req, res, next) {
  try {
    const { pickup_location, trip_date, time_slot, available_capacity } = req.body;
    if (!pickup_location || !trip_date || !time_slot || available_capacity === undefined) {
      return res.status(400).json({ error: 'pickup_location, trip_date, time_slot, available_capacity are required' });
    }
    if (!isValidDateString(trip_date)) {
      return res.status(400).json({ error: 'trip_date must be a valid date (e.g. YYYY-MM-DD)' });
    }
    if (!isPositiveInteger(available_capacity)) {
      return res.status(400).json({ error: 'available_capacity must be a positive whole number' });
    }
    const result = await pool.query(
      `INSERT INTO trips (user_id, pickup_location, trip_date, time_slot, available_capacity)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.user_id, pickup_location, trip_date, time_slot, available_capacity]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

// Browse all active trips (excludes the requester's own trips optionally via query param)
async function browseTrips(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT t.*, u.full_name AS deliverer_name, u.hostel_block AS deliverer_hostel
       FROM trips t JOIN users u ON t.user_id = u.user_id
       WHERE t.status = 'Active'
       ORDER BY t.trip_date ASC, t.time_slot ASC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function getTripById(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT t.*, u.full_name AS deliverer_name, u.hostel_block AS deliverer_hostel, u.phone_number AS deliverer_phone
       FROM trips t JOIN users u ON t.user_id = u.user_id
       WHERE t.trip_id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Trip not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

async function myTrips(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT * FROM trips WHERE user_id = $1 ORDER BY trip_date DESC`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

async function updateTrip(req, res, next) {
  try {
    const trip = await pool.query('SELECT * FROM trips WHERE trip_id = $1', [req.params.id]);
    if (trip.rows.length === 0) return res.status(404).json({ error: 'Trip not found' });
    if (trip.rows[0].user_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not authorized to edit this trip' });
    }

    const { pickup_location, trip_date, time_slot, available_capacity, status } = req.body;
    if (trip_date !== undefined && !isValidDateString(trip_date)) {
      return res.status(400).json({ error: 'trip_date must be a valid date (e.g. YYYY-MM-DD)' });
    }
    if (available_capacity !== undefined && !isPositiveInteger(available_capacity) && Number(available_capacity) !== 0) {
      return res.status(400).json({ error: 'available_capacity must be a whole number ≥ 0' });
    }
    // Cancellation has its own endpoint (DELETE /trips/:id) with its own semantics;
    // "Full"/"Completed" are set by the system as requests are accepted/delivered,
    // not chosen freely by the owner, so only allow reverting back to Active here.
    const allowedStatuses = ['Active'];
    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: `status can only be set to one of: ${allowedStatuses.join(', ')} here` });
    }
    const result = await pool.query(
      `UPDATE trips SET pickup_location = COALESCE($1, pickup_location),
                         trip_date = COALESCE($2, trip_date),
                         time_slot = COALESCE($3, time_slot),
                         available_capacity = COALESCE($4, available_capacity),
                         status = COALESCE($5, status)
       WHERE trip_id = $6 RETURNING *`,
      [pickup_location, trip_date, time_slot, available_capacity, status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

async function cancelTrip(req, res, next) {
  try {
    const trip = await pool.query('SELECT * FROM trips WHERE trip_id = $1', [req.params.id]);
    if (trip.rows.length === 0) return res.status(404).json({ error: 'Trip not found' });
    if (trip.rows[0].user_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Not authorized to cancel this trip' });
    }
    const result = await pool.query(
      `UPDATE trips SET status = 'Cancelled' WHERE trip_id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = { createTrip, browseTrips, getTripById, myTrips, updateTrip, cancelTrip };
