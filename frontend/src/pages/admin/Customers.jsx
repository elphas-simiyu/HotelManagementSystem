import { useState } from 'react';
import { PageHeader, DataTable, FilterBar } from '../../components/admin/AdminUI';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import { PageLoader, ErrorState } from '../../components/common/Feedback';
import useFetch from '../../hooks/useFetch';
import { getCustomers, getCustomer } from '../../services/adminService';
import { useConfig } from '../../context/ConfigContext';
import { fmtDate, fmtDateTime } from '../../utils/format';

function CustomerDetail({ id, onClose }) {
  const { money } = useConfig();
  const { data, loading, error } = useFetch(() => getCustomer(id), [id]);
  return (
    <Modal title={data?.user?.name || 'Customer'} onClose={onClose} wide>
      {loading ? <PageLoader /> : error ? <ErrorState message={error} /> : (
        <div className="space-y-6 text-sm">
          <p className="text-slate-600">{data.user.email}{data.user.phone ? ` · ${data.user.phone}` : ''} · Joined {fmtDate(data.user.createdAt)}</p>
          <section><h3 className="mb-2 font-bold">Bookings ({data.bookings.length})</h3>
            {data.bookings.length ? <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">{data.bookings.map((b) => <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 p-3"><span><strong>{b.code}</strong> · {b.room?.name} · {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}</span><span className="flex items-center gap-3"><StatusBadge status={b.status} />{money(b.totalAmount)}</span></li>)}</ul> : <p className="text-slate-500">No bookings.</p>}</section>
          <section><h3 className="mb-2 font-bold">Food orders ({data.orders.length})</h3>
            {data.orders.length ? <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">{data.orders.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 p-3"><span><strong>{o.code}</strong> · {fmtDateTime(o.createdAt)} · {o.items.length} item(s)</span><span className="flex items-center gap-3"><StatusBadge status={o.status} />{money(o.totalAmount)}</span></li>)}</ul> : <p className="text-slate-500">No orders.</p>}</section>
        </div>
      )}
    </Modal>
  );
}

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const { data, pagination, loading, error, reload } = useFetch(() => getCustomers({ search: search || undefined, page }), [search, page]);
  return (
    <>
      <PageHeader title="Customers" subtitle="Registered guests" />
      <FilterBar><div><label className="label">Search</label><input className="input" placeholder="Name or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div></FilterBar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (<>
        <DataTable loading={loading} rows={data} empty="No customers found." columns={[
          { header: 'Name', render: (u) => <span className="font-semibold">{u.name}</span> }, { header: 'Email', key: 'email' }, { header: 'Phone', render: (u) => u.phone || '—' },
          { header: 'Bookings', key: 'bookingCount' }, { header: 'Orders', key: 'orderCount' }, { header: 'Joined', render: (u) => fmtDate(u.createdAt) },
          { header: '', className: 'text-right', render: (u) => <button className="btn btn-outline btn-sm" onClick={() => setOpen(u.id)}>View history</button> },
        ]} />
        <Pagination pagination={pagination} onPage={setPage} />
      </>)}
      {open && <CustomerDetail id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
