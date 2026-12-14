import { useState } from 'react';
import { PageHeader, DataTable, FilterBar } from '../../components/admin/AdminUI';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import { ErrorState } from '../../components/common/Feedback';
import useFetch from '../../hooks/useFetch';
import { getPayments } from '../../services/adminService';
import { useConfig } from '../../context/ConfigContext';
import { fmtDateTime } from '../../utils/format';

export default function AdminPayments() {
  const { money } = useConfig();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, pagination, loading, error, reload } = useFetch(() => getPayments({ status: status || undefined, search: search || undefined, page }), [status, search, page]);
  return (
    <>
      <PageHeader title="Payments" subtitle="Paystack transactions" />
      <FilterBar>
        <div><label className="label">Status</label><select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{['SUCCESS', 'PENDING', 'FAILED', 'ABANDONED'].map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}</select></div>
        <div><label className="label">Reference</label><input className="input" placeholder="Search reference" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
      </FilterBar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (<>
        <DataTable loading={loading} rows={data} empty="No transactions found." columns={[
          { header: 'Reference', render: (p) => <code className="text-xs">{p.reference}</code> },
          { header: 'For', render: (p) => (p.booking ? `Booking ${p.booking.code}` : `Order ${p.foodOrder?.code}`) },
          { header: 'Customer', render: (p) => <><p>{p.user?.name}</p><p className="text-xs text-slate-500">{p.user?.email}</p></> },
          { header: 'Amount', render: (p) => <span className="font-semibold">{money(p.amount)}</span> },
          { header: 'Status', render: (p) => <><StatusBadge status={p.status} />{p.notes && <p className="mt-1 max-w-48 text-xs text-red-700">{p.notes}</p>}</> },
          { header: 'Date', render: (p) => fmtDateTime(p.paidAt || p.createdAt) },
        ]} />
        <Pagination pagination={pagination} onPage={setPage} />
      </>)}
    </>
  );
}
