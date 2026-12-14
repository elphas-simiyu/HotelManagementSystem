import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { site } from '../../utils/site';

const links = [['/rooms', 'Rooms'], ['/food', 'Restaurant'], ['/#gallery', 'Gallery'], ['/#contact', 'Contact']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const cls = ({ isActive }) => `px-1 py-2 text-sm font-semibold transition-colors ${isActive ? 'text-brass-600' : 'text-pine-900 hover:text-brass-600'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-pine-100 bg-linen/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="font-display text-xl font-semibold text-pine-900" onClick={() => setOpen(false)}>🌴 {site.name}</Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {links.map(([to, text]) => (to.includes('#') ? <a key={to} href={to} className={cls({ isActive: false })}>{text}</a> : <NavLink key={to} to={to} className={cls}>{text}</NavLink>))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/cart" className="relative rounded-lg p-2 text-pine-900 hover:bg-pine-100" aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brass-500 px-1 text-xs font-bold text-pine-950">{count}</span>}
          </Link>
          {user ? (
            <div className="hidden items-center gap-1 md:flex">
              {isAdmin && <Link to="/admin" className="btn btn-outline btn-sm"><LayoutDashboard className="h-4 w-4" /> Admin</Link>}
              <Link to="/account" className="btn btn-outline btn-sm"><User className="h-4 w-4" /> {user.name.split(' ')[0]}</Link>
              <button className="rounded-lg p-2 text-slate-600 hover:bg-pine-100" aria-label="Log out" onClick={() => { logout(); navigate('/'); }}><LogOut className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </div>
          )}
          <button className="rounded-lg p-2 text-pine-900 md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>

      {open && (
        <div className="border-t border-pine-100 bg-linen px-4 pb-4 md:hidden">
          <nav className="flex flex-col py-2" onClick={() => setOpen(false)}>
            {links.map(([to, text]) => <a key={to} href={to} className="py-2.5 font-semibold text-pine-900">{text}</a>)}
            {user ? (<>
              <Link to="/account" className="py-2.5 font-semibold text-pine-900">My account</Link>
              {isAdmin && <Link to="/admin" className="py-2.5 font-semibold text-pine-900">Admin dashboard</Link>}
              <button className="py-2.5 text-left font-semibold text-red-700" onClick={() => { logout(); navigate('/'); }}>Log out</button>
            </>) : (<>
              <Link to="/login" className="py-2.5 font-semibold text-pine-900">Log in</Link>
              <Link to="/register" className="py-2.5 font-semibold text-pine-900">Sign up</Link>
            </>)}
          </nav>
        </div>
      )}
    </header>
  );
}
