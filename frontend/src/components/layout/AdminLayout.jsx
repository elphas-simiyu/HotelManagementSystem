import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BedDouble, CalendarCheck, UtensilsCrossed, ClipboardList, Users, CreditCard, Menu, X, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const nav = [
  ['/admin', 'Dashboard', LayoutDashboard, true], ['/admin/rooms', 'Rooms', BedDouble], ['/admin/bookings', 'Bookings', CalendarCheck],
  ['/admin/food', 'Food menu', UtensilsCrossed], ['/admin/orders', 'Food orders', ClipboardList], ['/admin/customers', 'Customers', Users], ['/admin/payments', 'Payments', CreditCard],
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const item = ({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`;

  return (
    <div className="admin flex min-h-screen">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-900 p-4 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between px-2"><span className="text-lg font-bold text-white">Hotel Admin</span><button className="text-slate-300 lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X /></button></div>
        <nav className="space-y-1" aria-label="Admin" onClick={() => setOpen(false)}>
          {nav.map(([to, text, Icon, end]) => <NavLink key={to} to={to} end={end} className={item}><Icon className="h-4 w-4" /> {text}</NavLink>)}
        </nav>
        <div className="absolute inset-x-4 bottom-4 space-y-1 border-t border-white/10 pt-4">
          <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:text-white"><ExternalLink className="h-4 w-4" /> View website</Link>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:text-white" onClick={() => { logout(); navigate('/login'); }}><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:px-8">
          <button className="rounded p-1 lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
          <span className="ml-auto text-sm text-slate-600">{user?.name}</span>
        </header>
        <main className="p-4 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
