import { Link } from 'react-router-dom';
export default function AuctionCard({ rfq }) {
  return (
    <div className="bg-white rounded-lg border shadow-sm p-4 flex flex-col gap-3 hover:shadow transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-lg truncate">{rfq.rfq_name}</h3>
          <p className="text-sm text-slate-600">Ref: {rfq.reference_id}</p>
        </div>
        <span
          className={[
            'shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border',
            rfq.status === 'ACTIVE'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : rfq.status === 'CLOSED'
                ? 'bg-slate-100 text-slate-700 border-slate-200'
                : 'bg-amber-50 text-amber-700 border-amber-200',
          ].join(' ')}
        >
          {rfq.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-1 text-sm">
        <p className="text-slate-700">
          <span className="text-slate-500">Source:</span> {rfq.source_address || '-'}
        </p>
        <p className="text-slate-700">
          <span className="text-slate-500">Destination:</span> {rfq.destination_address || '-'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-md bg-slate-50 border px-3 py-2">
          <p className="text-xs text-slate-500">Lowest bid</p>
          <p className="font-semibold text-slate-900">{rfq.current_lowest_bid ?? '-'}</p>
        </div>
        <div className="rounded-md bg-slate-50 border px-3 py-2">
          <p className="text-xs text-slate-500">Closes</p>
          <p className="font-semibold text-slate-900">{new Date(rfq.close_time).toLocaleString()}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <p className="text-xs text-slate-500">
          Forced: {new Date(rfq.forced_close_time).toLocaleString()}
        </p>
        <Link
          to={'/auctions/' + rfq.id}
          className="inline-flex items-center justify-center rounded-md bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          View details
        </Link>
      </div>
    </div>
  );
}
