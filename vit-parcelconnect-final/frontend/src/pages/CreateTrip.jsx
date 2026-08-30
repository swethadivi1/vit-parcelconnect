import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function CreateTrip() {
  const [form, setForm] = useState({ pickup_location: '', trip_date: '', time_slot: '', available_capacity: 3 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.createTrip({ ...form, available_capacity: Number(form.available_capacity) });
      navigate('/my-trips');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Post a Parcel Collection Trip</h1>
        <p>Let other students know you're heading to the parcel office and can bring their parcel back.</p>
      </div>

      <div className="card" style={{ maxWidth: 480 }}>
        {error && <div className="error-banner">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Pickup Location</label>
            <input
              placeholder="e.g. Main Gate Parcel Office"
              value={form.pickup_location}
              onChange={(e) => update('pickup_location', e.target.value)}
              required
            />
          </div>
          <div className="form-grid">
            <div className="form-row">
              <label>Trip Date</label>
              <input type="date" value={form.trip_date} onChange={(e) => update('trip_date', e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Time Slot</label>
              <input placeholder="e.g. 5:00 PM - 6:00 PM" value={form.time_slot} onChange={(e) => update('time_slot', e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <label>Available Capacity (number of parcels you can carry)</label>
            <input type="number" min="1" value={form.available_capacity} onChange={(e) => update('available_capacity', e.target.value)} required />
          </div>
          <button className="btn btn-amber" disabled={loading}>{loading ? 'Posting…' : 'Post Trip'}</button>
        </form>
      </div>
    </div>
  );
}
