import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const { user } = useAuth();
  const [myTrips, setMyTrips] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.myTrips(), api.myOutgoingRequests(), api.incomingRequests()])
      .then(([trips, out, inc]) => {
        setMyTrips(trips);
        setOutgoing(out);
        setIncoming(inc);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const pendingIncoming = incoming.filter((r) => r.delivery_status === 'Pending').length;
  const activeOutgoing = outgoing.filter((r) => !['Delivered', 'Rejected'].includes(r.delivery_status)).length;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {user?.full_name}</h1>
        <p>{user?.hostel_block} · Room {user?.room_number} · {user?.vit_email}</p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading your dashboard…</div>}

      {!loading && (
        <>
          <div className="stat-grid">
            <div className="stat-box"><div className="num">{myTrips.length}</div><div className="label">Trips posted</div></div>
            <div className="stat-box"><div className="num">{pendingIncoming}</div><div className="label">Pending requests to review</div></div>
            <div className="stat-box"><div className="num">{activeOutgoing}</div><div className="label">Your active parcel requests</div></div>
          </div>

          <div className="card">
            <div className="row-between">
              <h3 style={{ margin: 0 }}>Quick actions</h3>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <Link className="btn btn-amber" to="/create-trip">+ Post a Trip</Link>
              <Link className="btn btn-outline" to="/trips">Browse Available Trips</Link>
              <Link className="btn btn-outline" to="/incoming">Review Incoming Requests</Link>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Your recent parcel requests</h3>
            {outgoing.length === 0 && <p className="muted">You haven't requested any parcels yet.</p>}
            {outgoing.slice(0, 5).map((r) => (
              <div key={r.request_id} className="row-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span>{r.parcel_details}</span>
                <StatusBadge status={r.delivery_status} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
