const pool = require('../config/db');

function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000)); // 4-digit, per Lab-5 data dictionary
}

// Deliverer generates OTP once parcel is "In Transit". OTP is shown to the requester
// out-of-band (in this MVP: fetched via GET by the requester) to be read aloud/entered at handover.
async function generateOtpForRequest(req, res, next) {
  try {
    const requestId = req.params.requestId;

    const reqResult = await pool.query(
      `SELECT pr.*, t.user_id AS deliverer_id FROM parcel_requests pr
       JOIN trips t ON pr.trip_id = t.trip_id WHERE pr.request_id = $1`,
      [requestId]
    );
    if (reqResult.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const request = reqResult.rows[0];

    if (request.deliverer_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Only the deliverer can generate the OTP' });
    }
    if (request.delivery_status !== 'In Transit') {
      return res.status(400).json({ error: 'Parcel must be "In Transit" before generating OTP' });
    }

    const txResult = await pool.query('SELECT * FROM transactions WHERE request_id = $1', [requestId]);
    if (txResult.rows.length === 0) {
      return res.status(404).json({ error: 'No transaction record found for this request' });
    }

    const otp = generateOtp();
    const updated = await pool.query(
      `UPDATE transactions SET otp_pin = $1 WHERE request_id = $2 RETURNING transaction_id, request_id, otp_pin, delivery_fee, payment_status`,
      [otp, requestId]
    );

    // NOTE: In production this OTP would be sent via SMS/push (Twilio/Firebase - not implemented here).
    // For MVP demo purposes it is returned directly in the API response.
    res.json({ message: 'OTP generated', ...updated.rows[0] });
  } catch (err) {
    next(err);
  }
}

// Requester (or deliverer at handover) submits the OTP to confirm delivery.
async function verifyOtp(req, res, next) {
  try {
    const requestId = req.params.requestId;
    const { otp_pin } = req.body;
    if (!otp_pin) return res.status(400).json({ error: 'otp_pin is required' });

    const reqResult = await pool.query(
      `SELECT pr.*, t.user_id AS deliverer_id FROM parcel_requests pr
       JOIN trips t ON pr.trip_id = t.trip_id WHERE pr.request_id = $1`,
      [requestId]
    );
    if (reqResult.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const request = reqResult.rows[0];

    // Either the requester or the deliverer involved in this request can perform verification at handover
    if (req.user.user_id !== request.requester_id && req.user.user_id !== request.deliverer_id) {
      return res.status(403).json({ error: 'Not authorized to verify OTP for this request' });
    }

    const txResult = await pool.query('SELECT * FROM transactions WHERE request_id = $1', [requestId]);
    if (txResult.rows.length === 0) return res.status(404).json({ error: 'Transaction record not found' });
    const transaction = txResult.rows[0];

    if (!transaction.otp_pin) {
      return res.status(400).json({ error: 'OTP has not been generated yet' });
    }
    if (transaction.otp_pin !== otp_pin) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Confirm delivery: update parcel status + finalize transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE parcel_requests SET delivery_status = 'Delivered' WHERE request_id = $1`,
        [requestId]
      );
      const finalTx = await client.query(
        `UPDATE transactions SET payment_status = 'Success', confirmed_at = NOW()
         WHERE request_id = $1 RETURNING *`,
        [requestId]
      );
      await client.query('COMMIT');
      res.json({ message: 'OTP verified — delivery confirmed', transaction: finalTx.rows[0] });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
}

// Only the requester or deliverer tied to the underlying request can view its transaction.
async function getTransactionByRequest(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT tx.*, pr.requester_id, t.user_id AS deliverer_id
       FROM transactions tx
       JOIN parcel_requests pr ON tx.request_id = pr.request_id
       JOIN trips t ON pr.trip_id = t.trip_id
       WHERE tx.request_id = $1`,
      [req.params.requestId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Transaction not found' });

    const tx = result.rows[0];
    if (req.user.user_id !== tx.requester_id && req.user.user_id !== tx.deliverer_id) {
      return res.status(403).json({ error: 'Not authorized to view this transaction' });
    }

    delete tx.requester_id;
    delete tx.deliverer_id;
    res.json(tx);
  } catch (err) {
    next(err);
  }
}

// Full transaction/delivery history for the logged-in user (as requester or deliverer)
async function myTransactionHistory(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT tx.*, pr.parcel_details, pr.delivery_status, pr.requester_id,
              t.user_id AS deliverer_id, t.pickup_location, t.trip_date
       FROM transactions tx
       JOIN parcel_requests pr ON tx.request_id = pr.request_id
       JOIN trips t ON pr.trip_id = t.trip_id
       WHERE pr.requester_id = $1 OR t.user_id = $1
       ORDER BY tx.transaction_id DESC`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { generateOtpForRequest, verifyOtp, getTransactionByRequest, myTransactionHistory };
