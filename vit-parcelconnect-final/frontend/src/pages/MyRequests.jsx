import { useEffect, useState } from 'react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { FEATURES } from '../config/reviewStage';

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [otpInputs, setOtpInputs] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [messages, setMessages] = useState({});

  function load() {
    setLoading(true);
    api.myOutgoingRequests().then(setRequests).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function setMsg(id, type, text) {
    setMessages((m) => ({ ...m, [id]: { type, text } }));
  }

  async function handleVerify(requestId) {
    const otp = otpInputs[requestId];
    if (!otp) return;
    setBusyId(requestId);
    setMsg(requestId, null, '');
    try {
      await api.verifyOtp(requestId, otp);
      setMsg(requestId, 'success', 'OTP verified — delivery confirmed!');
      load();
    } catch (err) {
      setMsg(requestId, 'error', err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>My Requests</h1>
        <p>Parcel requests you've submitted to other students' trips</p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading…</div>}

      {!loading && requests.length === 0 && (
        <div className="card empty-state">You haven't requested any parcels yet. Browse available trips to get started.</div>
      )}

      <div className="grid-list">
        {requests.map((r) => {
          const msg = messages[r.request_id];
          return (
            <div className="card" key={r.request_id}>
              <div className="row-between">
                <div>
                  <strong>{r.parcel_details}</strong>
                  <div className="muted">Trip: {r.pickup_location} · {new Date(r.trip_date).toLocaleDateString()} · {r.time_slot}</div>
                  <div className="muted">Deliverer: {r.deliverer_name}</div>
                  {r.tracking_id && <div className="muted">Tracking ID: {r.tracking_id}</div>}
                </div>
                <StatusBadge status={r.delivery_status} />
              </div>

              {r.delivery_status === 'In Transit' && (
                FEATURES.transactions ? (
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Enter the OTP given by your deliverer to confirm handover:
                  </label>
                  {msg?.type === 'error' && <div className="error-banner">{msg.text}</div>}
                  {msg?.type === 'success' && <div className="success-banner">{msg.text}</div>}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      style={{ maxWidth: 140 }}
                      maxLength={4}
                      placeholder="4-digit OTP"
                      value={otpInputs[r.request_id] || ''}
                      onChange={(e) => setOtpInputs((o) => ({ ...o, [r.request_id]: e.target.value }))}
                    />
                    <button className="btn btn-primary btn-sm" disabled={busyId === r.request_id} onClick={() => handleVerify(r.request_id)}>
                      {busyId === r.request_id ? 'Verifying…' : 'Verify OTP & Confirm Delivery'}
                    </button>
                  </div>
                </div>
                ) : (
                  <p className="muted" style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                    Handover &amp; delivery confirmation flow ships in the next milestone.
                  </p>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
