import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FEATURES } from '../config/reviewStage';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">PC</div>
          VIT ParcelConnect
        </div>
        <nav className="nav-links">
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>Dashboard</NavLink>
          <NavLink to="/trips" className={({ isActive }) => (isActive ? 'active' : '')}>Available Trips</NavLink>
          <NavLink to="/my-trips" className={({ isActive }) => (isActive ? 'active' : '')}>My Trips</NavLink>
          <NavLink to="/requests" className={({ isActive }) => (isActive ? 'active' : '')}>My Requests</NavLink>
          <NavLink to="/incoming" className={({ isActive }) => (isActive ? 'active' : '')}>Incoming</NavLink>
          {FEATURES.transactions && (
            <NavLink to="/history" className={({ isActive }) => (isActive ? 'active' : '')}>History</NavLink>
          )}
          <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>Profile</NavLink>
          <button onClick={handleLogout}>Logout ({user?.full_name?.split(' ')[0]})</button>
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
