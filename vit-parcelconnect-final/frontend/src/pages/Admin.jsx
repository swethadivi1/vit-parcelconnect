import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { useAdminAuth } from '../context/AdminAuthContext';

const TABS = [
  { key: 'users', label: 'Users' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'disputes', label: 'Disputes' },
];

export default function Admin() {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('users');

  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [disputes, setDisputes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');

  function loadAll() {
    setLoading(true);
    setError('');
    Promise.all([api.adminUsers(), api.adminTransactions(), api.adminDisputes()])
      .then(([u, t, d]) => {
        setUsers(u);
        setTransactions(t);
        setDisputes(d);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(loadAll, []);

  async function handleResolve(disputeId, resolution_status) {
    setBusyId(disputeId);
    setError('');
    try {
      await api.resolveDispute(disputeId, resolution_status);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const openDisputes = disputes.filter((d) => d.resolution_status === 'Open').length;
  const totalFees = transactions.reduce((sum, t) => sum + Number(t.delivery_fee || 0), 0);

  const filteredUsers = users.filter((u) =>
    !search ||
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.vit_email.toLowerCase().includes(search.toLowerCase()) ||
    u.hostel_block.toLowerCase().includes(search.toLowerCase())
  );

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div>
      <div className="page-header row-between">
        <div>
          <h1>Admin</h1>
          <p>Platform-wide view across all users, transactions, and disputes</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>Log Out</button>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading admin data…</div>}

      {!loading && (
        <>
          <div className="stat-grid">
            <div className="stat-box"><div className="num">{users.length}</div><div className="label">Registered users</div></div>
            <div className="stat-box"><div className="num">{transactions.length}</div><div className="label">Total transactions</div></div>
            <div className="stat-box"><div className="num">{openDisputes}</div><div className="label">Open disputes</div></div>
            <div className="stat-box"><div className="num">₹{totalFees.toFixed(2)}</div><div className="label">Total delivery fees</div></div>
          </div>

          <div className="tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`tab ${tab === t.key ? 'active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
                {t.key === 'disputes' && openDisputes > 0 && <span className="tab-count">{openDisputes}</span>}
              </button>
            ))}
          </div>

          {tab === 'users' && (
            <div className="card">
              <div className="row-between" style={{ marginBottom: 14 }}>
                <h3 style={{ margin: 0 }}>All Users</h3>
                <input
                  style={{ maxWidth: 240 }}
                  placeholder="Search name, email, hostel…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {filteredUsers.length === 0 ? (
                <p className="muted">No users match your search.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>VIT Email</th>
                      <th>Hostel</th>
                      <th>Room</th>
                      <th>Phone</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.user_id}>
                        <td>#{u.user_id}</td>
                        <td>{u.full_name}</td>
                        <td>{u.vit_email}</td>
                        <td>{u.hostel_block}</td>
                        <td>{u.room_number}</td>
                        <td>{u.phone_number}</td>
                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'transactions' && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>All Transactions</h3>
              {transactions.length === 0 ? (
                <p className="muted">No transactions yet.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Txn ID</th>
                      <th>Parcel</th>
                      <th>Fee</th>
                      <th>Payment</th>
                      <th>Delivery</th>
                      <th>Confirmed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.transaction_id}>
                        <td>#{tx.transaction_id}</td>
                        <td>{tx.parcel_details}</td>
                        <td>₹{tx.delivery_fee}</td>
                        <td><StatusBadge status={tx.payment_status} /></td>
                        <td><StatusBadge status={tx.delivery_status} /></td>
                        <td>{tx.confirmed_at ? new Date(tx.confirmed_at).toLocaleString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'disputes' && (
            <div className="grid-list">
              {disputes.length === 0 && (
                <div className="card empty-state">No disputes have been raised.</div>
              )}
              {disputes.map((d) => (
                <div className="card" key={d.dispute_id}>
                  <div className="row-between">
                    <div>
                      <strong>Dispute #{d.dispute_id}</strong>
                      <div className="muted">Request #{d.request_id} · Raised {new Date(d.created_at).toLocaleString()}</div>
                    </div>
                    <StatusBadge status={d.resolution_status} />
                  </div>
                  <p style={{ marginBottom: d.resolution_status === 'Resolved' ? 0 : 14 }}>{d.complaint_description}</p>

                  {d.resolution_status !== 'Resolved' && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      {d.resolution_status === 'Open' && (
                        <button
                          className="btn btn-outline btn-sm"
                          disabled={busyId === d.dispute_id}
                          onClick={() => handleResolve(d.dispute_id, 'In Review')}
                        >
                          Mark In Review
                        </button>
                      )}
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={busyId === d.dispute_id}
                        onClick={() => handleResolve(d.dispute_id, 'Resolved')}
                      >
                        {busyId === d.dispute_id ? 'Saving…' : 'Mark Resolved'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
