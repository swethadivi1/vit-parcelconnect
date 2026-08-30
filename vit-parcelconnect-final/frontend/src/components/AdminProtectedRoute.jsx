import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function AdminProtectedRoute({ children }) {
  const { admin, hydrated } = useAdminAuth();

  if (!hydrated) return <div className="spinner-text">Loading…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return children;
}
