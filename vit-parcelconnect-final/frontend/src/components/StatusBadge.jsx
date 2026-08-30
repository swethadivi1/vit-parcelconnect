export default function StatusBadge({ status }) {
  const map = {
    Pending: 'badge-pending',
    Accepted: 'badge-accepted',
    'In Transit': 'badge-transit',
    Delivered: 'badge-delivered',
    Rejected: 'badge-rejected',
    Cancelled: 'badge-cancelled',
    Active: 'badge-active',
    Full: 'badge-pending',
    Completed: 'badge-delivered',
    Success: 'badge-delivered',
    Failed: 'badge-rejected',
    Open: 'badge-pending',
    'In Review': 'badge-transit',
    Resolved: 'badge-delivered',
  };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
}
