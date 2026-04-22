import { useState } from 'react';
export default function BidForm({ onSubmit }) {
  const [form, setForm] = useState({ carrier_name:'', freight_charges:'', origin_charges:'', destination_charges:'', transit_time:'', validity:'' });
  const handle = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const bidAmount = (
    (Number(form.freight_charges) || 0) +
    (Number(form.origin_charges) || 0) +
    (Number(form.destination_charges) || 0)
  ).toFixed(2);
  return (
    <form className="grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={(e)=>{e.preventDefault();onSubmit(form);}}>
      <div>
        <label className="text-sm font-medium text-slate-700">Carrier Name</label>
        <input name="carrier_name" value={form.carrier_name} onChange={handle} placeholder="Carrier Name" className="input mt-1" required />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700">Freight Charges</label>
        <input type="number" min="0" step="0.01" name="freight_charges" value={form.freight_charges} onChange={handle} placeholder="0.00" className="input mt-1" required />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700">Origin Charges</label>
        <input type="number" min="0" step="0.01" name="origin_charges" value={form.origin_charges} onChange={handle} placeholder="0.00" className="input mt-1" required />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700">Destination Charges</label>
        <input type="number" min="0" step="0.01" name="destination_charges" value={form.destination_charges} onChange={handle} placeholder="0.00" className="input mt-1" required />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700">Transit Time</label>
        <input name="transit_time" value={form.transit_time} onChange={handle} placeholder="e.g. 2 days" className="input mt-1" required />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-700">Validity of Quote</label>
        <input name="validity" value={form.validity} onChange={handle} placeholder="e.g. 7 days" className="input mt-1" required />
      </div>
      <div className="md:col-span-2 rounded-md border bg-slate-50 p-3 text-sm">
        <p className="text-slate-600">Auto bid amount</p>
        Auto Bid Amount = {bidAmount} (Freight + Origin + Destination)
      </div>
      <button className="btn-success md:col-span-2">Submit Lower Bid</button>
    </form>
  );
}
