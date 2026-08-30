import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const initial = {
  full_name: '', vit_email: '', password: '', hostel_block: '', room_number: '', phone_number: '',
};

export default function Register() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.register(form);
      login(res.user, res.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="brand-mark" style={{ marginBottom: 10 }}>PC</div>
        <h1>Create your account</h1>
        <p className="sub">Register with your VIT student email</p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Full Name</label>
            <input value={form.full_name} onChange={(e) => update('full_name', e.target.value)} required />
          </div>
          <div className="form-row">
            <label>VIT Email</label>
            <input
              type="email"
              placeholder="yourname2024@vitstudent.ac.in"
              value={form.vit_email}
              onChange={(e) => update('vit_email', e.target.value)}
              required
            />
          </div>
          <div className="form-row">
            <label>Password (min 6 characters)</label>
            <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)} required />
          </div>
          <div className="form-grid">
            <div className="form-row">
              <label>Hostel Block</label>
              <input placeholder="e.g. MH1" value={form.hostel_block} onChange={(e) => update('hostel_block', e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Room Number</label>
              <input placeholder="e.g. 204" value={form.room_number} onChange={(e) => update('room_number', e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <label>Phone Number</label>
            <input value={form.phone_number} onChange={(e) => update('phone_number', e.target.value)} required />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
