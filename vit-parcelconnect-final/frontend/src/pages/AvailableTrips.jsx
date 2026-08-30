import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function AvailableTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.browseTrips().then(setTrips).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Available Trips</h1>
        <p>Students already heading to the parcel office — request them to bring your parcel back</p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading trips…</div>}

      {!loading && trips.length === 0 && (
        <div className="card empty-state">No active trips right now. Check back later.</div>
      )}

      <div className="grid-list">
        {trips.map((t) => (
          <div className="card" key={t.trip_id}>
            <div className="row-between">
              <div>
                <strong>{t.pickup_location}</strong>
                <div className="muted">{new Date(t.trip_date).toLocaleDateString()} · {t.time_slot}</div>
                <div className="muted">Deliverer: {t.deliverer_name} ({t.deliverer_hostel})</div>
                <div className="muted">Capacity left: {t.available_capacity}</div>
              </div>
              <Link className="btn btn-primary btn-sm" to={`/trips/${t.trip_id}`}>View & Request</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
