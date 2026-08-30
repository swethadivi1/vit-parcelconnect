import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    api.myTrips().then(setTrips).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCancel(id) {
    if (!confirm('Cancel this trip?')) return;
    try {
      await api.cancelTrip(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <div className="page-header row-between">
        <div>
          <h1>My Trips</h1>
          <p>Trips you've posted as a deliverer</p>
        </div>
        <Link className="btn btn-amber" to="/create-trip">+ Post a Trip</Link>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading…</div>}

      {!loading && trips.length === 0 && (
        <div className="card empty-state">You haven't posted any trips yet.</div>
      )}

      <div className="grid-list">
        {trips.map((t) => (
          <div className="card" key={t.trip_id}>
            <div className="row-between">
              <div>
                <strong>{t.pickup_location}</strong>
                <div className="muted">{new Date(t.trip_date).toLocaleDateString()} · {t.time_slot}</div>
                <div className="muted">Capacity remaining: {t.available_capacity}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <StatusBadge status={t.status} />
                {t.status === 'Active' && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancel(t.trip_id)}>Cancel</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
