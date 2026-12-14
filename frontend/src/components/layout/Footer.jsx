import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import { site } from '../../utils/site';

export default function Footer() {
  return (
    <footer className="bg-pine-950 text-pine-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-xl text-white">🌴 {site.name}</p>
          <p className="mt-3 max-w-xs text-sm text-pine-200">Quiet rooms, a kitchen worth staying in for, and staff who remember your name.</p>
        </div>
        <div>
          <h3 className="font-sans text-sm font-semibold text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/rooms" className="hover:text-brass-500">Rooms &amp; suites</Link></li>
            <li><Link to="/food" className="hover:text-brass-500">Restaurant menu</Link></li>
            <li><Link to="/account" className="hover:text-brass-500">My bookings</Link></li>
            <li><Link to="/login" className="hover:text-brass-500">Log in</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-sans text-sm font-semibold text-white">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {site.address}</li>
            <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" /> {site.phone}</li>
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" /> {site.email}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-pine-800 py-5 text-center text-xs text-pine-200">© {new Date().getFullYear()} {site.name}. All rights reserved.</div>
    </footer>
  );
}
