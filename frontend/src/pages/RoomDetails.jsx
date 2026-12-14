import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Users, BedDouble, Check } from 'lucide-react';
import Img from '../components/common/Img';
import { PageLoader, ErrorState, Spinner } from '../components/common/Feedback';
import useFetch from '../hooks/useFetch';
import { getRoom, getQuote } from '../services/roomService';
import { useConfig } from '../context/ConfigContext';
import { isoDate } from '../utils/format';

export default function RoomDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { money } = useConfig();
  const { data: room, loading, error, reload } = useFetch(() => getRoom(id), [id]);
  const [active, setActive] = useState(0);
  const [f, setF] = useState({ checkIn: params.get('checkIn') || isoDate(1), checkOut: params.get('checkOut') || isoDate(2), guests: params.get('guests') || 1 });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const ready = f.checkIn && f.checkOut && f.checkOut > f.checkIn;
  const { data: quote, loading: quoting } = useFetch(() => getQuote(id, f), [id, f.checkIn, f.checkOut, f.guests], { enabled: !!ready });

  if (loading) return <PageLoader />;
  if (error) return <div className="mx-auto max-w-3xl px-4 py-12"><ErrorState message={error} onRetry={reload} /></div>;
  const images = room.images?.length ? room.images : [{ url: null }];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div>
          <Img src={images[active]?.url} alt={room.name} className="aspect-[16/10] w-full rounded-xl object-cover" />
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto">
              {images.map((im, i) => <button key={im.url} onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} className={`h-20 w-28 shrink-0 overflow-hidden rounded-lg border-2 ${i === active ? 'border-brass-500' : 'border-transparent'}`}><Img src={im.url} className="h-full w-full object-cover" /></button>)}
            </div>
          )}
          <p className="mt-8 text-sm font-semibold text-brass-600">{room.type?.name} · Room {room.roomNumber}</p>
          <h1 className="mt-1 text-4xl text-pine-900">{room.name}</h1>
          <div className="mt-3 flex flex-wrap gap-5 text-slate-700">
            <span className="flex items-center gap-2"><Users className="h-5 w-5" /> Up to {room.maxOccupancy} guests</span>
            {room.bedConfiguration && <span className="flex items-center gap-2"><BedDouble className="h-5 w-5" /> {room.bedConfiguration}</span>}
          </div>
          <p className="mt-6 max-w-prose whitespace-pre-line text-slate-700">{room.description}</p>
          {room.amenities?.length > 0 && (<>
            <h2 className="mt-8 text-2xl text-pine-900">Amenities</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">{room.amenities.map((a) => <li key={a} className="flex items-center gap-2 text-slate-700"><Check className="h-4 w-4 text-pine-700" /> {a}</li>)}</ul>
          </>)}
        </div>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <p><span className="text-3xl font-semibold text-pine-900">{money(room.pricePerNight)}</span> <span className="text-slate-500">/ night</span></p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div><label className="label">Check-in</label><input type="date" className="input" min={isoDate(0)} value={f.checkIn} onChange={set('checkIn')} /></div>
            <div><label className="label">Check-out</label><input type="date" className="input" min={f.checkIn} value={f.checkOut} onChange={set('checkOut')} /></div>
          </div>
          <div className="mt-3"><label className="label">Guests</label><input type="number" min="1" max={room.maxOccupancy} className="input" value={f.guests} onChange={set('guests')} /></div>

          <div className="mt-5 min-h-16 rounded-lg bg-pine-50 p-3 text-sm" aria-live="polite">
            {!ready ? 'Choose valid dates to see the price.' : quoting ? <span className="flex items-center gap-2"><Spinner /> Checking availability…</span> : quote ? (
              quote.available ? (<div className="flex justify-between"><span>{quote.nights} night{quote.nights > 1 ? 's' : ''} × {money(quote.pricePerNight)}</span><strong className="text-base text-pine-900">{money(quote.totalAmount)}</strong></div>)
              : <span className="font-semibold text-red-700">Not available for these dates{Number(f.guests) > room.maxOccupancy ? ' or guest count' : ''}.</span>
            ) : 'Could not check availability.'}
          </div>
          <button className="btn btn-primary mt-4 w-full" disabled={!quote?.available} onClick={() => navigate(`/booking/${id}?${new URLSearchParams(f)}`)}>Reserve this room</button>
          <p className="mt-3 text-center text-xs text-slate-500">You won't be charged until you pay on the next steps.</p>
        </aside>
      </div>
    </div>
  );
}
