import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

const AuthContext = createContext(null);

const STORAGE_KEY = 'ember_staff_auth';

function readStoredAuth() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      token: typeof parsed?.token === 'string' ? parsed.token : null,
      role: parsed?.role === 'kitchen' || parsed?.role === 'admin' ? parsed.role : null,
    };
  } catch {
    return { token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);
  const [verifying, setVerifying] = useState(Boolean(readStoredAuth().token));

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!auth.token) {
        setVerifying(false);
        return;
      }
      try {
        const res = await apiFetch('/auth/me', { token: auth.token });
        if (!active) return;
        const next = { token: auth.token, role: res.role };
        setAuth(next);
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        if (!active) return;
        setAuth({ token: null, role: null });
        sessionStorage.removeItem(STORAGE_KEY);
      } finally {
        if (active) setVerifying(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [auth.token]);

  const login = useCallback(async (role, password) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: { role, password },
    });
    const next = { token: res.token, role: res.role };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setAuth(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setAuth({ token: null, role: null });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        role: auth.role,
        verifying,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
