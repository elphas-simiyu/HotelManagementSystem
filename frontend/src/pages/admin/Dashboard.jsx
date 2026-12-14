import { BedDouble, DoorOpen, DoorClosed, CalendarCheck, Clock, Users, UtensilsCrossed, Wallet } from 'lucide-react';
import { PageHeader, DataTable } from '../../components/admin/AdminUI';
import { PageLoader, ErrorState } from '../../components/common/Feedback';
import StatusBadge from '../../components/common/StatusBadge';
import useFetch from '../../hooks/useFetch';
import { getDashboard } from '../../services/adminService';
import { useConfig } from '../../context/ConfigContext';
import { fmtDate } from '../../utils/format';

export default function Dashboard() {
  const { data: d, loading, error, reload } = useFetch(getDashboard);
  const { money } = useConfig();
  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const stats = [
    ['Total rooms', d.totalRooms, BedDouble], ['Available rooms', d.availableRooms, DoorOpen], ['Occupied rooms', d.occupiedRooms, DoorClosed], ['Total bookings', d.totalBookings, CalendarCheck],
    ['Pending bookings', d.pendingBookings, Clock], ['Customers', d.totalCustomers, Users], ['Food orders', d.totalFoodOrders, UtensilsCrossed], ['Revenue (verified)', money(d.totalRevenue), Wallet],
  ];
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Today at a glance" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([name, value, Icon]) => (
          <div key={name} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <span className="rounded-lg bg-slate-100 p-3 text-slate-700"><Icon className="h-5 w-5" /></span>
            <div><p className="text-sm text-slate-500">{name}</p><p className="text-2xl font-bold text-slate-900">{value}</p></div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Room revenue</p><p className="text-xl font-bold">{money(d.bookingRevenue)}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Restaurant revenue</p><p className="text-xl font-bold">{money(d.foodRevenue)}</p></div>
      </div>
      <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900">Recent bookings</h2>
      <DataTable rows={d.recentBookings} empty="No bookings yet." columns={[
        { header: 'Code', key: 'code' }, { header: 'Guest', render: (b) => b.user?.name }, { header: 'Room', render: (b) => b.room?.name },
        { header: 'Stay', render: (b) => `${fmtDate(b.checkIn)} → ${fmtDate(b.checkOut)}` }, { header: 'Status', render: (b) => <StatusBadge status={b.status} /> },
      ]} />
    </>
  );
}
