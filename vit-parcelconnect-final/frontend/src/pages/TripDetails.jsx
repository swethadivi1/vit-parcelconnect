import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ parcel_details: '', tracking_id: '', locker_shop_info: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.getTrip(id).then(setTrip).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [id]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.createRequest({ trip_id: Number(id), ...form });
      setSuccess('Parcel request submitted! The deliverer will review it shortly.');
      setForm({ parcel_details: '', tracking_id: '', locker_shop_info: '' });
      setTimeout(() => navigate('/requests'), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="spinner-text">Loading trip…</div>;
  if (error && !trip) return <div className="error-banner">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Trip Details</h1>
      </div>

      <div className="card">
        <div className="row-between">
          <div>
            <strong style={{ fontSize: 16 }}>{trip.pickup_location}</strong>
            <div className="muted">{new Date(trip.trip_date).toLocaleDateString()} · {trip.time_slot}</div>
            <div className="muted">Deliverer: {trip.deliverer_name} ({trip.deliverer_hostel})</div>
            <div className="muted">Capacity left: {trip.available_capacity}</div>
          </div>
          <StatusBadge status={trip.status} />
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Request This Trip for Your Parcel</h3>
        {success && <div className="success-banner">{success}</div>}
        {error && <div className="error-banner">{error}</div>}

        {trip.status !== 'Active' || trip.available_capacity <= 0 ? (
          <p className="muted">This trip is not accepting new requests.</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Parcel Details</label>
              <textarea
                rows="3"
                placeholder="e.g. Amazon box, medium size, books"
                value={form.parcel_details}
                onChange={(e) => update('parcel_details', e.target.value)}
                required
              />
            </div>
            <div className="form-grid">
              <div className="form-row">
                <label>Tracking ID (optional)</label>
                <input value={form.tracking_id} onChange={(e) => update('tracking_id', e.target.value)} />
              </div>
              <div className="form-row">
                <label>Locker / Shop Info (optional)</label>
                <input value={form.locker_shop_info} onChange={(e) => update('locker_shop_info', e.target.value)} />
              </div>
            </div>
            <button className="btn btn-amber" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit Parcel Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
