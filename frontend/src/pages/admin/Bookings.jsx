import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader, DataTable, FilterBar } from '../../components/admin/AdminUI';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import { ErrorState } from '../../components/common/Feedback';
import useFetch from '../../hooks/useFetch';
import { getAllBookings, updateBookingStatus } from '../../services/bookingService';
import { errorMessage } from '../../services/api';
import { useConfig } from '../../context/ConfigContext';
import { fmtDate, label } from '../../utils/format';

const STATUSES = ['PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'];
const ACTIONS = { PENDING_PAYMENT: [['CONFIRMED', 'Confirm'], ['CANCELLED', 'Cancel']], CONFIRMED: [['CHECKED_IN', 'Check in'], ['CANCELLED', 'Cancel']], CHECKED_IN: [['CHECKED_OUT', 'Check out']] };

export default function AdminBookings() {
  const { money } = useConfig();
  const [flt, setFlt] = useState({ status: '', from: '', to: '', search: '' });
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = useFetch(() => getAllBookings({ ...Object.fromEntries(Object.entries(flt).filter(([, v]) => v)), page }), [flt, page]);
  const set = (k) => (e) => { setFlt({ ...flt, [k]: e.target.value }); setPage(1); };

  const change = async (b, status) => {
    if (status === 'CANCELLED' && !window.confirm(`Cancel booking ${b.code}? Any refund must be handled in Paystack.`)) return;
    try { await updateBookingStatus(b.id, status); toast.success(`Booking ${label(status).toLowerCase()}`); reload(true); } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <>
      <PageHeader title="Bookings" subtitle="Confirm, check in and check out guests" />
      <FilterBar>
        <div><label className="label">Status</label><select className="input" value={flt.status} onChange={set('status')}><option value="">All</option>{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></div>
        <div><label className="label">Check-in from</label><input type="date" className="input" value={flt.from} onChange={set('from')} /></div>
        <div><label className="label">Check-in to</label><input type="date" className="input" value={flt.to} onChange={set('to')} /></div>
        <div><label className="label">Search</label><input className="input" placeholder="Code, name or email" value={flt.search} onChange={set('search')} /></div>
      </FilterBar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (<>
        <DataTable loading={loading} rows={data} empty="No bookings match these filters." columns={[
          { header: 'Booking', render: (b) => <><p className="font-semibold">{b.code}</p><p className="text-xs text-slate-500">{b.room?.name}</p></> },
          { header: 'Guest', render: (b) => <><p>{b.user?.name}</p><p className="text-xs text-slate-500">{b.user?.email}{b.user?.phone ? ` · ${b.user.phone}` : ''}</p></> },
          { header: 'Stay', render: (b) => <><p>{fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}</p><p className="text-xs text-slate-500">{b.nights} nights · {b.guests} guests</p></> },
          { header: 'Total', render: (b) => money(b.totalAmount) }, { header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
          { header: 'Actions', render: (b) => <div className="flex flex-wrap gap-1">{(ACTIONS[b.status] || []).map(([s, t]) => <button key={s} className={`btn btn-sm ${s === 'CANCELLED' ? 'btn-danger' : 'btn-outline'}`} onClick={() => change(b, s)}>{t}</button>)}</div> },
        ]} />
        <Pagination pagination={pagination} onPage={setPage} />
      </>)}
    </>
  );
}
