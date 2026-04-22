import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="container-app py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/auctions" className="font-bold text-slate-900 tracking-tight">
              RFQ Auction
            </Link>
            <div className="hidden sm:flex items-center gap-1">
              <Link to="/auctions" className="btn-ghost px-3 py-2">Auctions</Link>
              {user?.role === 'BUYER' && <Link to="/create-rfq" className="btn-ghost px-3 py-2">Create RFQ</Link>}
              {user?.role === 'ADMIN' && <Link to="/admin" className="btn-ghost px-3 py-2">Admin</Link>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-600">{user?.role}</p>
            </div>
            <button onClick={logout} className="btn-danger px-3 py-2">Logout</button>
          </div>
        </div>
      </nav>
      <main className="container-app py-6">{children}</main>
    </div>
  );
}
