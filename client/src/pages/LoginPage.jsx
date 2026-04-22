import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LoginPage() {
  const { loginAs } = useAuth();
  const nav = useNavigate();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const { data } = await api.get('/demo-users');
        setUsers(data);
      } catch (e) {
        setUsers([
          { name: 'Admin', email: 'admin@test.com' },
          { name: 'Buyer', email: 'buyer@test.com' },
          { name: 'Supplier1', email: 'sup1@test.com' },
          { name: 'Supplier2', email: 'sup2@test.com' },
          { name: 'Supplier3', email: 'sup3@test.com' },
        ]);
      }
    };
    loadUsers();
  }, []);

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight">RFQ Auction</h1>
          <p className="muted mt-1">Demo login (Buyer / Supplier / Admin)</p>
        </div>

        <div className="card card-pad">
          <h2 className="section-title mb-1">Choose a user</h2>
          <p className="muted mb-4">One click login to explore the UI.</p>

          <div className="space-y-2">
            {users.map((u) => (
              <button
                key={u.email}
                className="w-full btn-primary justify-between"
                onClick={async () => { await loginAs(u.email); nav('/auctions'); }}
              >
                <span>Login as {u.name}</span>
                <span className="text-white/80 text-xs">{u.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
