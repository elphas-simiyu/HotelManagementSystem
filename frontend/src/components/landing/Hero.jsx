import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import { site } from '../../utils/site';
import { isoDate } from '../../utils/format';

export default function Hero() {
  const navigate = useNavigate();
  const [f, setF] = useState({ checkIn: isoDate(1), checkOut: isoDate(3), guests: 2 });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = (e) => { e.preventDefault(); navigate(`/rooms?${new URLSearchParams(f)}`); };

  return (
    <section className="relative">
      <div className="relative h-[34rem] overflow-hidden bg-pine-900 sm:h-[38rem]">
        <img src={site.hero} alt="" className="absolute inset-0 h-full w-full object-cover" fetchpriority="high" />
        <div className="absolute inset-0 bg-gradient-to-r from-pine-950/85 via-pine-950/55 to-pine-950/10" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-16 sm:px-6">
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.05] text-white sm:text-6xl">Sleep well. Eat better. Stay a little longer.</h1>
          <p className="mt-5 max-w-xl text-lg text-pine-100">{site.name} is a small hotel with quiet rooms, a restaurant that sends meals to your door, and no hidden fees.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/rooms" className="btn btn-brass">Book a Room</Link>
            <Link to="/rooms" className="btn border border-white/60 text-white hover:bg-white/10">Explore Rooms</Link>
            <Link to="/food" className="btn border border-white/60 text-white hover:bg-white/10">View Food Menu</Link>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="relative z-10 mx-auto -mt-12 grid max-w-5xl gap-4 rounded-xl bg-white p-5 shadow-xl sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end sm:p-6" aria-label="Check availability">
        <div><label className="label flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> Check-in</label><input type="date" className="input" min={isoDate(0)} value={f.checkIn} onChange={set('checkIn')} required /></div>
        <div><label className="label flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> Check-out</label><input type="date" className="input" min={f.checkIn} value={f.checkOut} onChange={set('checkOut')} required /></div>
        <div><label className="label flex items-center gap-1.5"><Users className="h-4 w-4" /> Guests</label><input type="number" min="1" max="10" className="input" value={f.guests} onChange={set('guests')} required /></div>
        <button className="btn btn-primary h-[2.7rem]">Check availability</button>
      </form>
    </section>
  );
}
