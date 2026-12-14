import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import Img from '../components/common/Img';
import Field from '../components/common/Field';
import { PageLoader, ErrorState, Spinner } from '../components/common/Feedback';
import useFetch from '../hooks/useFetch';
import { getRoom, getQuote } from '../services/roomService';
import { createBooking } from '../services/bookingService';
import { payAndRedirect } from '../services/paymentService';
import { errorMessage } from '../services/api';
import { useConfig } from '../context/ConfigContext';
import { fmtDate, isoDate } from '../utils/format';

export default function Booking() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { money, expiryMinutes } = useConfig();
  const { data: room, loading, error, reload } = useFetch(() => getRoom(roomId), [roomId]);
  const [f, setF] = useState({ checkIn: params.get('checkIn') || isoDate(1), checkOut: params.get('checkOut') || isoDate(2), guests: params.get('guests') || 1, specialRequests: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const ready = f.checkOut > f.checkIn;
  const { data: quote, loading: quoting } = useFetch(() => getQuote(roomId, f), [roomId, f.checkIn, f.checkOut, f.guests], { enabled: ready });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    let booking;
    try {
      booking = (await createBooking({ roomId, checkIn: f.checkIn, checkOut: f.checkOut, guests: Number(f.guests), specialRequests: f.specialRequests || undefined })).data;
    } catch (err) { toast.error(errorMessage(err)); setBusy(false); return; }
    try {
      await payAndRedirect('booking', booking.id); // leaves the page on success
    } catch (err) {
      toast.error(`${errorMessage(err)} Your room is held for ${expiryMinutes} minutes; you can pay from My account.`);
      navigate('/account');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <div className="mx-auto max-w-3xl px-4 py-12"><ErrorState message={error} onRetry={reload} /></div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl text-pine-900">Confirm your stay</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_20rem]">
        <form onSubmit={submit} className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Check-in"><input type="date" className="input" min={isoDate(0)} value={f.checkIn} onChange={set('checkIn')} required /></Field>
            <Field label="Check-out"><input type="date" className="input" min={f.checkIn} value={f.checkOut} onChange={set('checkOut')} required /></Field>
          </div>
          <Field label="Guests" hint={`This room sleeps up to ${room.maxOccupancy}.`}><input type="number" className="input" min="1" max={room.maxOccupancy} value={f.guests} onChange={set('guests')} required /></Field>
          <Field label="Special requests (optional)"><textarea className="input" rows="3" maxLength="1000" value={f.specialRequests} onChange={set('specialRequests')} placeholder="Late arrival, extra pillows, a quiet floor…" /></Field>
          <button className="btn btn-brass w-full" disabled={busy || !quote?.available}>{busy ? <><Spinner /> Preparing payment…</> : `Pay ${quote?.available ? money(quote.totalAmount) : ''} with Paystack`}</button>
          <p className="text-xs text-slate-500">We hold the room for {expiryMinutes} minutes while you pay. Your booking is confirmed once Paystack confirms the payment.</p>
        </form>

        <aside className="card h-fit overflow-hidden">
          <Img src={room.images?.[0]?.url} alt={room.name} className="aspect-[16/10] w-full object-cover" />
          <div className="space-y-2 p-5 text-sm">
            <h2 className="text-xl text-pine-900">{room.name}</h2>
            <p className="text-slate-600">{fmtDate(f.checkIn)} → {fmtDate(f.checkOut)}</p>
            <hr className="border-slate-200" />
            {quoting ? <Spinner /> : quote ? (quote.available ? (<>
              <div className="flex justify-between"><span>{quote.nights} night{quote.nights > 1 ? 's' : ''} × {money(quote.pricePerNight)}</span><span>{money(quote.totalAmount)}</span></div>
              <div className="flex justify-between text-base font-semibold text-pine-900"><span>Total</span><span>{money(quote.totalAmount)}</span></div>
            </>) : <p className="font-semibold text-red-700">Not available for these dates or guest count.</p>) : <p className="text-slate-500">Select valid dates.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
