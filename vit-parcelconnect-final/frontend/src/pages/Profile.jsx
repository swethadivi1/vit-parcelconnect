import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setForm({ full_name: user.full_name, hostel_block: user.hostel_block, room_number: user.room_number, phone_number: user.phone_number });
  }, [user]);

  if (!form) return <div className="spinner-text">Loading profile…</div>;

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await api.updateMe(form);
      setUser(updated);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your ParcelConnect account details</p>
      </div>

      <div className="card" style={{ maxWidth: 480 }}>
        {message && <div className="success-banner">{message}</div>}
        {error && <div className="error-banner">{error}</div>}

        <div className="form-row">
          <label>VIT Email (cannot be changed)</label>
          <input value={user.vit_email} disabled />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Full Name</label>
            <input value={form.full_name} onChange={(e) => update('full_name', e.target.value)} required />
          </div>
          <div className="form-grid">
            <div className="form-row">
              <label>Hostel Block</label>
              <input value={form.hostel_block} onChange={(e) => update('hostel_block', e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Room Number</label>
              <input value={form.room_number} onChange={(e) => update('room_number', e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <label>Phone Number</label>
            <input value={form.phone_number} onChange={(e) => update('phone_number', e.target.value)} required />
          </div>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}
