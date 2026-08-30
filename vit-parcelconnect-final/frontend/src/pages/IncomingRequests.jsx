import { useEffect, useState } from 'react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { FEATURES } from '../config/reviewStage';

export default function IncomingRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [otpDisplay, setOtpDisplay] = useState({});

  function load() {
    setLoading(true);
    api.incomingRequests().then(setRequests).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleAccept(id) {
    setBusyId(id); setError('');
    try { await api.acceptRequest(id); load(); }
    catch (err) { setError(err.message); }
    finally { setBusyId(null); }
  }

  async function handleReject(id) {
    setBusyId(id); setError('');
    try { await api.rejectRequest(id); load(); }
    catch (err) { setError(err.message); }
    finally { setBusyId(null); }
  }

  async function handleInTransit(id) {
    setBusyId(id); setError('');
    try { await api.updateRequestStatus(id, 'In Transit'); load(); }
    catch (err) { setError(err.message); }
    finally { setBusyId(null); }
  }

  async function handleGenerateOtp(id) {
    setBusyId(id); setError('');
    try {
      const res = await api.generateOtp(id);
      setOtpDisplay((o) => ({ ...o, [id]: res.otp_pin }));
    } catch (err) { setError(err.message); }
    finally { setBusyId(null); }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Incoming Requests</h1>
        <p>Parcel requests from other students on trips you posted</p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading…</div>}

      {!loading && requests.length === 0 && (
        <div className="card empty-state">No incoming requests yet. Post a trip to get requests from other students.</div>
      )}

      <div className="grid-list">
        {requests.map((r) => (
          <div className="card" key={r.request_id}>
            <div className="row-between">
              <div>
                <strong>{r.parcel_details}</strong>
                <div className="muted">Requester: {r.requester_name} ({r.hostel_block}, Room {r.room_number})</div>
                <div className="muted">Trip: {r.pickup_location} · {new Date(r.trip_date).toLocaleDateString()} · {r.time_slot}</div>
                {r.tracking_id && <div className="muted">Tracking ID: {r.tracking_id}</div>}
              </div>
              <StatusBadge status={r.delivery_status} />
            </div>

            {r.delivery_status === 'Pending' && (
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" disabled={busyId === r.request_id} onClick={() => handleAccept(r.request_id)}>Accept</button>
                <button className="btn btn-danger btn-sm" disabled={busyId === r.request_id} onClick={() => handleReject(r.request_id)}>Reject</button>
              </div>
            )}

            {r.delivery_status === 'Accepted' && (
              <div style={{ marginTop: 12 }}>
                {FEATURES.transactions ? (
                  <button className="btn btn-amber btn-sm" disabled={busyId === r.request_id} onClick={() => handleInTransit(r.request_id)}>
                    Mark as In Transit (picked up)
                  </button>
                ) : (
                  <p className="muted">Handover &amp; delivery confirmation flow ships in the next milestone.</p>
                )}
              </div>
            )}

            {FEATURES.transactions && r.delivery_status === 'In Transit' && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                {!otpDisplay[r.request_id] ? (
                  <button className="btn btn-primary btn-sm" disabled={busyId === r.request_id} onClick={() => handleGenerateOtp(r.request_id)}>
                    Generate Delivery OTP
                  </button>
                ) : (
                  <>
                    <p className="muted">Share this OTP with the requester at handover:</p>
                    <div className="otp-display">{otpDisplay[r.request_id]}</div>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
