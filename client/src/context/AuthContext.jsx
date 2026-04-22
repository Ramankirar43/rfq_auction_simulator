import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('rfq_user') || 'null'));
  const loginAs = async (email) => {
    const { data } = await api.post('/login-demo', { email, password: '1234' });
    setUser(data.user);
    localStorage.setItem('rfq_user', JSON.stringify(data.user));
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem('rfq_user');
  };
  const value = useMemo(() => ({ user, loginAs, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
