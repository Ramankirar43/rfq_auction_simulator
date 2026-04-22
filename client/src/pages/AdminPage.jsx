import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [pastAuctions, setPastAuctions] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', role: 'BUYER', password: '1234' });

  const load = async () => {
    const [usersRes, auctionsRes] = await Promise.all([
      api.get('/admin/users', { params: { requester_role: user.role } }),
      api.get('/admin/past-auctions', { params: { requester_role: user.role } }),
    ]);
    setUsers(usersRes.data);
    setPastAuctions(auctionsRes.data);
  };

  useEffect(() => {
    load();
  }, []);

  const addUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/users', { ...form, requester_role: user.role });
      setForm({ name: '', email: '', role: 'BUYER', password: '1234' });
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create user');
    }
  };

  const deleteAuction = async (id) => {
    setError('');
    try {
      await api.delete('/admin/rfqs/' + id, { data: { requester_role: user.role } });
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete auction');
    }
  };
  const deleteUser = async (id) => {
    setError('');
    try {
      await api.delete('/admin/users/' + id, { data: { requester_role: user.role } });
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete user');
    }
  };

  if (user.role !== 'ADMIN') return <p>Admin access only.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin</h1>
        <p className="muted">Manage demo users and past auctions.</p>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <section className="card card-pad">
        <h2 className="section-title mb-3">Add Buyer or Supplier</h2>
        <form onSubmit={addUser} className="grid md:grid-cols-4 gap-3">
          <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
          <select className="input" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
            <option value="BUYER">BUYER</option>
            <option value="SUPPLIER">SUPPLIER</option>
          </select>
          <button className="btn-primary">Add User</button>
        </form>
      </section>

      <section className="card card-pad">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="section-title">Existing Users</h2>
          <p className="muted">{users.length} total</p>
        </div>
        <div className="overflow-auto">
          <table className="table min-w-[720px]">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Role</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((entry) => (
                <tr key={entry.id}>
                  <td className="font-medium">{entry.name}</td>
                  <td className="text-slate-700">{entry.email}</td>
                  <td><span className="rounded-full border px-2 py-0.5 text-xs font-semibold">{entry.role}</span></td>
                  <td>
                    {['BUYER', 'SUPPLIER'].includes(entry.role) ? (
                      <button onClick={() => deleteUser(entry.id)} className="btn-danger px-3 py-1.5">Delete</button>
                    ) : (
                      <span className="text-slate-500">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card card-pad">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="section-title">Past Auctions</h2>
          <p className="muted">{pastAuctions.length} total</p>
        </div>
        <div className="overflow-auto">
          <table className="table min-w-[720px]">
            <thead>
              <tr>
                <th>RFQ</th><th>Ref</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pastAuctions.map((rfq) => (
                <tr key={rfq.id}>
                  <td className="font-medium">{rfq.rfq_name}</td>
                  <td className="text-slate-700">{rfq.reference_id}</td>
                  <td><span className="rounded-full border px-2 py-0.5 text-xs font-semibold">{rfq.status}</span></td>
                  <td><button onClick={() => deleteAuction(rfq.id)} className="btn-danger px-3 py-1.5">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
