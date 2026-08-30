import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import Layout from './components/Layout';
import { FEATURES } from './config/reviewStage';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CreateTrip from './pages/CreateTrip';
import MyTrips from './pages/MyTrips';
import AvailableTrips from './pages/AvailableTrips';
import TripDetails from './pages/TripDetails';
import MyRequests from './pages/MyRequests';
import IncomingRequests from './pages/IncomingRequests';
import TransactionHistory from './pages/TransactionHistory';
import AdminLogin from './pages/AdminLogin';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminAuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {FEATURES.disputes && (
              <>
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <AdminProtectedRoute>
                      <Admin />
                    </AdminProtectedRoute>
                  }
                />
              </>
            )}

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/create-trip" element={<CreateTrip />} />
              <Route path="/my-trips" element={<MyTrips />} />
              <Route path="/trips" element={<AvailableTrips />} />
              <Route path="/trips/:id" element={<TripDetails />} />
              <Route path="/requests" element={<MyRequests />} />
              <Route path="/incoming" element={<IncomingRequests />} />
              {FEATURES.transactions && <Route path="/history" element={<TransactionHistory />} />}
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
