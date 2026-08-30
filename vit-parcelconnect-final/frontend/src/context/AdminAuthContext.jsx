import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getAdminToken } from '../api/client';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Lightweight session check: if a token exists we treat the admin as
    // logged in optimistically; requests will 401/403 out if it's stale.
    const token = getAdminToken();
    setAdmin(token ? { restored: true } : null);
    setHydrated(true);
  }, []);

  const login = useCallback((adminData, token) => {
    localStorage.setItem('pc_admin_token', token);
    setAdmin(adminData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('pc_admin_token');
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, login, logout, hydrated }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
