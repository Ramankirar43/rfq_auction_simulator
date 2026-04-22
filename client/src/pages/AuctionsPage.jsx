import { useEffect, useState } from 'react';
import api from '../services/api';
import { socket } from '../services/socket';
import AuctionCard from '../components/AuctionCard';
export default function AuctionsPage() {
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/rfqs');
    setRfqs(data);
    setLoading(false);
  };
  useEffect(() => {
    load();
    socket.connect();
    socket.on('rfq_updated', load);
    return () => socket.off('rfq_updated', load);
  }, []);
  if (loading) return <p className="muted">Loading auctions...</p>;
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Auctions</h1>
          <p className="muted">Live RFQs update automatically.</p>
        </div>
        <p className="muted">{rfqs.length} auctions</p>
      </div>

      {rfqs.length ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rfqs.map((r) => <AuctionCard key={r.id} rfq={r} />)}
        </div>
      ) : (
        <div className="card card-pad">
          <p className="section-title">No auctions yet</p>
          <p className="muted mt-1">Create an RFQ (buyer) or wait for one to appear.</p>
        </div>
      )}
    </div>
  );
}
