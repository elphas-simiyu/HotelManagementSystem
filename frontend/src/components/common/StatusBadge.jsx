import { label } from '../../utils/format';

const tone = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-800', PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-emerald-100 text-emerald-800', SUCCESS: 'bg-emerald-100 text-emerald-800', PAID: 'bg-emerald-100 text-emerald-800', AVAILABLE: 'bg-emerald-100 text-emerald-800',
  CHECKED_IN: 'bg-sky-100 text-sky-800', PREPARING: 'bg-sky-100 text-sky-800', READY: 'bg-indigo-100 text-indigo-800',
  CHECKED_OUT: 'bg-slate-200 text-slate-700', SERVED: 'bg-slate-200 text-slate-700',
  CANCELLED: 'bg-red-100 text-red-800', FAILED: 'bg-red-100 text-red-800', ABANDONED: 'bg-slate-200 text-slate-700',
  MAINTENANCE: 'bg-amber-100 text-amber-800', UNAVAILABLE: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[status] || 'bg-slate-100 text-slate-700'}`}>{label(status)}</span>;
}
