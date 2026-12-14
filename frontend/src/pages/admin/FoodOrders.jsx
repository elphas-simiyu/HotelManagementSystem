import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader, FilterBar } from '../../components/admin/AdminUI';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import { PageLoader, EmptyState, ErrorState } from '../../components/common/Feedback';
import useFetch from '../../hooks/useFetch';
import { getAllOrders, updateOrderStatus } from '../../services/orderService';
import { errorMessage } from '../../services/api';
import { useConfig } from '../../context/ConfigContext';
import { fmtDateTime, label } from '../../utils/format';

const STATUSES = ['PENDING_PAYMENT', 'PAID', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'];
const NEXT = { PAID: ['PREPARING', 'Start preparing'], PREPARING: ['READY', 'Mark ready'], READY: ['SERVED', 'Mark served'] };
const CAN_CANCEL = ['PAID', 'PREPARING'];

export default function AdminFoodOrders() {
  const { money } = useConfig();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = useFetch(() => getAllOrders({ status: status || undefined, page }), [status, page]);
  useEffect(() => { const t = setInterval(() => reload(true), 20000); return () => clearInterval(t); }, [reload]); // new orders appear without refreshing

  const change = async (o, next) => {
    if (next === 'CANCELLED' && !window.confirm(`Cancel order ${o.code}? Any refund must be handled in Paystack.`)) return;
    try { await updateOrderStatus(o.id, next); toast.success(`Order ${label(next).toLowerCase()}`); reload(true); } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <>
      <PageHeader title="Food orders" subtitle="Updates every 20 seconds" />
      <FilterBar><div><label className="label">Status</label><select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div></FilterBar>
      {loading && !data ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <EmptyState title="No orders" text="Orders appear here after customers pay." /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((o) => (
            <article key={o.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-bold text-slate-900">{o.code}</p><p className="text-xs text-slate-500">{fmtDateTime(o.createdAt)} · {o.user?.name}</p></div>
                <StatusBadge status={o.status} />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-700">{label(o.orderType)}{o.roomNumber ? ` → Room ${o.roomNumber}` : ''}</p>
              <ul className="mt-2 space-y-1 text-sm">{o.items?.map((i) => <li key={i.id} className="flex justify-between"><span>{i.quantity} × {i.name}</span><span className="text-slate-500">{money(i.lineTotal)}</span></li>)}</ul>
              {o.notes && <p className="mt-3 rounded bg-amber-50 p-2 text-sm text-amber-900">Note: {o.notes}</p>}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="font-bold">{money(o.totalAmount)}</span>
                <div className="flex gap-2">
                  {CAN_CANCEL.includes(o.status) && <button className="btn btn-danger btn-sm" onClick={() => change(o, 'CANCELLED')}>Cancel</button>}
                  {NEXT[o.status] && <button className="btn btn-primary btn-sm" onClick={() => change(o, NEXT[o.status][0])}>{NEXT[o.status][1]}</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pagination pagination={pagination} onPage={setPage} />
    </>
  );
}
