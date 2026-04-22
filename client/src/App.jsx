import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AuctionsPage from './pages/AuctionsPage';
import AuctionDetailsPage from './pages/AuctionDetailsPage';
import CreateRfqPage from './pages/CreateRfqPage';
import AdminPage from './pages/AdminPage';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/auctions" element={<Protected><AuctionsPage /></Protected>} />
      <Route path="/auctions/:id" element={<Protected><AuctionDetailsPage /></Protected>} />
      <Route path="/create-rfq" element={<Protected><CreateRfqPage /></Protected>} />
      <Route path="/admin" element={<Protected><AdminPage /></Protected>} />
      <Route path="*" element={<Navigate to="/auctions" replace />} />
    </Routes>
  );
}
