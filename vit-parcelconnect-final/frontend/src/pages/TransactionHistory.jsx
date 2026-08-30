import { useEffect, useState } from 'react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function TransactionHistory() {
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.transactionHistory().then(setTxs).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Transaction / Delivery History</h1>
        <p>All parcel deliveries you were involved in, as requester or deliverer</p>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <div className="spinner-text">Loading…</div>}

      {!loading && txs.length === 0 && (
        <div className="card empty-state">No transactions yet.</div>
      )}

      {!loading && txs.length > 0 && (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Txn ID</th>
                <th>Parcel</th>
                <th>Fee</th>
                <th>Payment Status</th>
                <th>Delivery Status</th>
                <th>Confirmed At</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((tx) => (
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
        </div>
      )}
    </div>
  );
}
