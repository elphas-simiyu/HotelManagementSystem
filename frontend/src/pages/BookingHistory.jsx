import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import StatusBadge from '../components/common/StatusBadge';
import { PageLoader, EmptyState, ErrorState } from '../components/common/Feedback';
import useFetch from '../hooks/useFetch';
import { getMyBookings, cancelBooking } from '../services/bookingService';
import { getMyOrders, cancelOrder } from '../services/orderService';
import { getMyPayments, payAndRedirect } from '../services/paymentService';
import { errorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useConfig } from '../context/ConfigContext';
import { fmtDate, fmtDateTime, label } from '../utils/format';

const STEPS = ['PAID', 'PREPARING', 'READY', 'SERVED'];

function OrderTracker({ status }) {
  if (status === 'CANCELLED' || status === 'PENDING_PAYMENT') return null;
  const at = STEPS.indexOf(status);
  return (
    <ol className="mt-3 flex items-center gap-1 text-xs" aria-label="Order progress">
      {STEPS.map((s, i) => (<li key={s} className="flex flex-1 items-center gap-1"><span className={`h-1.5 flex-1 rounded-full ${i <= at ? 'bg-pine-700' : 'bg-slate-200'}`} /><span className={i <= at ? 'font-semibold text-pine-800' : 'text-slate-400'}>{label(s)}</span></li>))}
    </ol>
  );
}

export default function BookingHistory() {
  const { user } = useAuth();
  const { money } = useConfig();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'bookings';
  const [busyId, setBusyId] = useState(null);
  const bookings = useFetch(getMyBookings);
  const orders = useFetch(getMyOrders);
  const payments = useFetch(getMyPayments);

  // Keep food order progress fresh while the page is open
  useEffect(() => { const t = setInterval(() => { orders.reload(true); }, 30000); return () => clearInterval(t); }, []); // eslint-disable-line

  const act = async (id, fn) => {
    setBusyId(id);
    try { await fn(); } catch (err) { toast.error(errorMessage(err)); setBusyId(null); }
  };
  const cancel = (svc, id, reload) => act(id, async () => { await svc(id); toast.success('Cancelled'); reload(); setBusyId(null); });

  const tabBtn = (key, text) => <button role="tab" aria-selected={tab === key} onClick={() => setParams({ tab: key })} className={`border-b-2 px-4 py-2 text-sm font-semibold ${tab === key ? 'border-brass-500 text-pine-900' : 'border-transparent text-slate-500 hover:text-pine-900'}`}>{text}</button>;
  const section = (res, empty, render) => res.loading ? <PageLoader /> : res.error ? <ErrorState message={res.error} onRetry={res.reload} /> : !res.data?.length ? empty : <div className="space-y-4">{res.data.map(render)}</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl text-pine-900">My account</h1>
      <p className="mt-1 text-slate-600">{user.name} · {user.email}</p>
      <div className="mt-6 flex border-b border-slate-200" role="tablist">{tabBtn('bookings', 'Bookings')}{tabBtn('orders', 'Food orders')}{tabBtn('payments', 'Payments')}</div>

      <div className="mt-6">
        {tab === 'bookings' && section(bookings, <EmptyState title="No bookings yet" text="Your reservations will appear here." action={<Link to="/rooms" className="btn btn-primary">Explore Rooms</Link>} />, (b) => (
          <article key={b.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs text-slate-500">{b.code}</p><h2 className="text-xl text-pine-900">{b.room?.name}</h2><p className="text-sm text-slate-600">{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {b.nights} night{b.nights > 1 ? 's' : ''} · {b.guests} guest{b.guests > 1 ? 's' : ''}</p></div>
              <div className="text-right"><StatusBadge status={b.status} /><p className="mt-2 font-semibold text-pine-900">{money(b.totalAmount)}</p></div>
            </div>
            {b.status === 'PENDING_PAYMENT' && (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                <button className="btn btn-brass btn-sm" disabled={busyId === b.id} onClick={() => act(b.id, () => payAndRedirect('booking', b.id))}>Pay now</button>
                <button className="btn btn-danger btn-sm" disabled={busyId === b.id} onClick={() => cancel(cancelBooking, b.id, bookings.reload)}>Cancel</button>
                {b.expiresAt && <span className="text-xs text-amber-700">Held until {fmtDateTime(b.expiresAt)}</span>}
              </div>
            )}
          </article>
        ))}

        {tab === 'orders' && section(orders, <EmptyState title="No food orders yet" action={<Link to="/food" className="btn btn-primary">View Food Menu</Link>} />, (o) => (
          <article key={o.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs text-slate-500">{o.code} · {fmtDateTime(o.createdAt)}</p><h2 className="text-lg text-pine-900">{label(o.orderType)}{o.roomNumber ? ` · Room ${o.roomNumber}` : ''}</h2>
                <p className="text-sm text-slate-600">{o.items?.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p></div>
              <div className="text-right"><StatusBadge status={o.status} /><p className="mt-2 font-semibold text-pine-900">{money(o.totalAmount)}</p></div>
            </div>
            <OrderTracker status={o.status} />
            {o.status === 'PENDING_PAYMENT' && (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                <button className="btn btn-brass btn-sm" disabled={busyId === o.id} onClick={() => act(o.id, () => payAndRedirect('food_order', o.id))}>Pay now</button>
                <button className="btn btn-danger btn-sm" disabled={busyId === o.id} onClick={() => cancel(cancelOrder, o.id, orders.reload)}>Cancel</button>
              </div>
            )}
          </article>
        ))}

        {tab === 'payments' && section(payments, <EmptyState title="No payments yet" />, (p) => (
          <article key={p.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p className="font-semibold text-pine-900">{p.booking ? `Booking ${p.booking.code}` : `Order ${p.foodOrder?.code}`}</p><p className="text-xs text-slate-500">{p.reference} · {fmtDateTime(p.paidAt || p.createdAt)}</p></div>
            <div className="flex items-center gap-4"><StatusBadge status={p.status} /><span className="font-semibold">{money(p.amount)}</span></div>
          </article>
        ))}
      </div>
    </div>
  );
}
