import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { socket } from '../services/socket';
import BidForm from '../components/BidForm';
import useCountdown from '../hooks/useCountdown';
import { useAuth } from '../context/AuthContext';

function rankingsFromBids(bids) {
  const best = {};
  bids.forEach((b) => { if (!best[b.supplier_id] || Number(b.bid_amount) < Number(best[b.supplier_id].bid_amount)) best[b.supplier_id] = b; });
  return Object.values(best).sort((a,b)=>Number(a.bid_amount)-Number(b.bid_amount)).map((b,i)=>({ ...b, rank: 'L'+(i+1) }));
}

export default function AuctionDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [rfq, setRfq] = useState(null);
  const [bids, setBids] = useState([]);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const countdown = useCountdown(rfq?.close_time);
  const rankings = useMemo(() => rankingsFromBids(bids), [bids]);
  const triggerLabel = rfq?.trigger_types ? rfq.trigger_types : (rfq?.trigger_type || '-');
  const lowestBidAmount = useMemo(() => {
    const nums = bids.map((b) => Number(b.bid_amount)).filter((n) => Number.isFinite(n));
    return nums.length ? Math.min(...nums) : null;
  }, [bids]);
  const yourLowestBids = useMemo(() => {
    if (user?.role !== 'SUPPLIER' || lowestBidAmount == null) return [];
    return bids
      .filter((b) => String(b.supplier_id) === String(user.id))
      .filter((b) => Number(b.bid_amount) === Number(lowestBidAmount))
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }, [bids, lowestBidAmount, user?.id, user?.role]);

  const load = async () => {
    const [rfqRes, bidsRes, logsRes] = await Promise.all([api.get('/rfqs/' + id), api.get('/rfqs/' + id + '/bids'), api.get('/rfqs/' + id + '/logs')]);
    setRfq(rfqRes.data); setBids(bidsRes.data); setLogs(logsRes.data);
  };
  useEffect(() => {
    load();
    socket.connect();
    socket.emit('join_auction', id);
    socket.on('auction_update', (payload) => { if (String(payload.rfqId) === String(id)) { setBids(payload.bids); setRfq((prev)=> ({ ...prev, ...payload.rfq })); load(); } });
    return () => { socket.emit('leave_auction', id); socket.off('auction_update'); };
  }, [id]);

  const submitBid = async (form) => {
    setError('');
    try {
      await api.post('/rfqs/' + id + '/bid', { ...form, supplier_id: user.id, supplier_name: user.name });
    } catch (e) {
      setError(e?.response?.data?.message || 'Bid rejected');
    }
  };
  if (!rfq) return <p>Loading...</p>;
  return (
    <div className="space-y-4">
      <div className="card p-4 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-bold truncate">{rfq.rfq_name} <span className="text-slate-500 font-semibold">({rfq.reference_id})</span></h2>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
              <p><span className="text-slate-500">Buyer:</span> {rfq.buyer_name}</p>
              <p><span className="text-slate-500">Countdown:</span> {countdown}</p>
              <p><span className="text-slate-500">Status:</span> <span className="font-semibold">{rfq.status}</span></p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 w-full md:w-auto">
            <div className="rounded-md bg-slate-50 border px-3 py-2">
              <p className="text-xs text-slate-500">Current lowest</p>
              <p className="font-semibold text-slate-900">{rfq.current_lowest_bid ?? bids[0]?.bid_amount ?? '-'}</p>
            </div>
            <div className="rounded-md bg-slate-50 border px-3 py-2">
              <p className="text-xs text-slate-500">Closes</p>
              <p className="font-semibold text-slate-900">{new Date(rfq.close_time).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="mt-3 grid md:grid-cols-2 gap-2 text-sm">
          <p className="text-slate-700"><span className="text-slate-500">Source:</span> {rfq.source_address || '-'}</p>
          <p className="text-slate-700"><span className="text-slate-500">Destination:</span> {rfq.destination_address || '-'}</p>
        </div>

        <div className="mt-3 text-sm text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
          <p><span className="text-slate-500">Forced:</span> {new Date(rfq.forced_close_time).toLocaleString()}</p>
          <p><span className="text-slate-500">Trigger window:</span> {rfq.trigger_window_minutes}m</p>
          <p><span className="text-slate-500">Extension:</span> {rfq.extension_duration_minutes}m</p>
          <p><span className="text-slate-500">Type(s):</span> {triggerLabel}</p>
        </div>
      </div>

      {user.role === 'SUPPLIER' && rfq.status === 'ACTIVE' && (
        <div className="card card-pad">
          <h3 className="section-title mb-2">Place a bid</h3>
          <BidForm onSubmit={submitBid} />
        </div>
      )}
      {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card card-pad overflow-auto">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h3 className="section-title">All Bids</h3>
            <p className="muted">{bids.length} bids</p>
          </div>
          <table className="table min-w-[860px]">
            <thead>
              <tr>
                <th>Supplier</th><th>Carrier</th><th>Bid</th><th>Freight</th><th>Origin</th><th>Destination</th><th>Transit</th><th>Validity</th>
              </tr>
            </thead>
            <tbody>
              {bids.map((b) => (
                <tr key={b.id}>
                  <td className="font-medium">{b.supplier_name}</td>
                  <td>{b.carrier_name || '-'}</td>
                  <td className="font-semibold">{b.bid_amount}</td>
                  <td>{b.freight_charges}</td>
                  <td>{b.origin_charges}</td>
                  <td>{b.destination_charges}</td>
                  <td>{b.transit_time}</td>
                  <td>{b.validity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-4">
          {user.role === 'SUPPLIER' && (
            <div className="card card-pad">
              <h3 className="section-title mb-1">Your lowest bids</h3>
              <p className="muted mb-3">
                Only shows your bids that match the <span className="font-semibold">current lowest bid</span>.
              </p>
              {yourLowestBids.length ? (
                <div className="overflow-auto">
                  <table className="table min-w-[720px]">
                    <thead>
                      <tr>
                        <th>Bid</th>
                        <th>Carrier</th>
                        <th>Freight</th>
                        <th>Origin</th>
                        <th>Destination</th>
                        <th>Transit</th>
                        <th>Validity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {yourLowestBids.map((b) => (
                        <tr key={b.id}>
                          <td className="font-semibold">{b.bid_amount}</td>
                          <td>{b.carrier_name || '-'}</td>
                          <td>{b.freight_charges}</td>
                          <td>{b.origin_charges}</td>
                          <td>{b.destination_charges}</td>
                          <td>{b.transit_time}</td>
                          <td>{b.validity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-md border bg-slate-50 p-3 text-sm text-slate-700">
                  You don’t currently have the lowest bid.
                </div>
              )}
            </div>
          )}
          <div className="card card-pad">
            <h3 className="section-title mb-2">Supplier Rankings</h3>
            <ul className="text-sm space-y-1">
              {rankings.map((r) => (
                <li key={r.supplier_id} className="flex items-center justify-between gap-3">
                  <span className="text-slate-700">
                    <span className="font-semibold">{r.rank}</span> · {r.supplier_name}
                  </span>
                  <span className="font-semibold">{r.bid_amount}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card card-pad max-h-80 overflow-auto">
            <h3 className="section-title mb-2">Activity Log</h3>
            <ul className="text-sm space-y-1 text-slate-700">
              {logs.map((l) => (
                <li key={l.id} className="flex gap-2">
                  <span className="text-slate-500 shrink-0">[{new Date(l.created_at).toLocaleTimeString()}]</span>
                  <span className="min-w-0">{l.message}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
