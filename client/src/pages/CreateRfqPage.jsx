import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
export default function CreateRfqPage() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [error, setError] = useState('');
  const [form, setForm] = useState({ rfq_name:'', reference_id:'', start_time:'', close_time:'', forced_close_time:'', pickup_service_date:'', source_address:'', destination_address:'', trigger_window_minutes:'10', extension_duration_minutes:'5', trigger_types:['A'] });
  const handle = (e) => setForm((p)=>({ ...p, [e.target.name]: e.target.value }));
  const toggleTrigger = (value) => {
    setForm((prev) => {
      const exists = prev.trigger_types.includes(value);
      const trigger_types = exists ? prev.trigger_types.filter((item) => item !== value) : prev.trigger_types.concat(value);
      return { ...prev, trigger_types };
    });
  };
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.rfq_name || !form.reference_id) return setError('RFQ Name and Reference ID are required');
    if (new Date(form.start_time) >= new Date(form.close_time)) return setError('Start time must be before close time');
    if (new Date(form.forced_close_time) <= new Date(form.close_time)) return setError('Forced close must be later than close time');
    if (!form.trigger_types.length) return setError('Select at least one trigger type');
    // await api.post('/rfqs', { ...form, buyer_id: user.id });
    await api.post('/rfqs', {
      ...form,
      buyer_id: user.id,
      start_time: new Date(form.start_time).toISOString(),
      close_time: new Date(form.close_time).toISOString(),
      forced_close_time: new Date(form.forced_close_time).toISOString()
    });
    nav('/auctions');
  };
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create RFQ</h1>
        <p className="muted">Buyer: {user?.name}</p>
      </div>

      <form onSubmit={submit} className="card card-pad grid md:grid-cols-2 gap-4">
        {error && <div className="md:col-span-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div>
          <label className="text-sm font-medium text-slate-700">RFQ Name</label>
          <input name="rfq_name" value={form.rfq_name} onChange={handle} className="input mt-1" placeholder="RFQ Name" required />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Reference ID</label>
          <input name="reference_id" value={form.reference_id} onChange={handle} className="input mt-1" placeholder="Reference ID" required />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">Bid Start Date & Time</label>
          <input type="datetime-local" name="start_time" value={form.start_time} onChange={handle} className="input mt-1" required />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Bid Close Date & Time</label>
          <input type="datetime-local" name="close_time" value={form.close_time} onChange={handle} className="input mt-1" required />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">Forced Bid Close Date & Time</label>
          <input type="datetime-local" name="forced_close_time" value={form.forced_close_time} onChange={handle} className="input mt-1" required />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Pickup / Service Date</label>
          <input type="date" name="pickup_service_date" value={form.pickup_service_date} onChange={handle} className="input mt-1" />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">Source Address</label>
          <input name="source_address" value={form.source_address} onChange={handle} className="input mt-1" placeholder="Source address" required />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Destination Address</label>
          <input name="destination_address" value={form.destination_address} onChange={handle} className="input mt-1" placeholder="Destination address" required />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700">Trigger Window (X Minutes)</label>
          <input type="number" name="trigger_window_minutes" value={form.trigger_window_minutes} onChange={handle} className="input mt-1" required />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Extension Duration (Y Minutes)</label>
          <input type="number" name="extension_duration_minutes" value={form.extension_duration_minutes} onChange={handle} className="input mt-1" required />
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-semibold text-slate-900 mb-2">Trigger Types</p>
          <div className="grid md:grid-cols-3 gap-2">
            <label className="flex gap-2 items-start rounded-md border bg-slate-50 px-3 py-2 text-sm">
              <input type="checkbox" className="mt-0.5" checked={form.trigger_types.includes('A')} onChange={() => toggleTrigger('A')} />
              <span>A) Bid received in last X minutes</span>
            </label>
            <label className="flex gap-2 items-start rounded-md border bg-slate-50 px-3 py-2 text-sm">
              <input type="checkbox" className="mt-0.5" checked={form.trigger_types.includes('B')} onChange={() => toggleTrigger('B')} />
              <span>B) Any supplier rank change in last X minutes</span>
            </label>
            <label className="flex gap-2 items-start rounded-md border bg-slate-50 px-3 py-2 text-sm">
              <input type="checkbox" className="mt-0.5" checked={form.trigger_types.includes('C')} onChange={() => toggleTrigger('C')} />
              <span>C) Lowest bidder (L1) rank change in last X minutes</span>
            </label>
          </div>
        </div>

        <button className="btn-primary md:col-span-2">Create RFQ</button>
      </form>
    </div>
  );
}
