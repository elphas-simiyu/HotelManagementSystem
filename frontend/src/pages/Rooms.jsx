import { useSearchParams } from 'react-router-dom';
import RoomCard from '../components/rooms/RoomCard';
import { PageLoader, EmptyState, ErrorState } from '../components/common/Feedback';
import useFetch from '../hooks/useFetch';
import { getRooms, getAvailableRooms, getRoomTypes } from '../services/roomService';
import { isoDate } from '../utils/format';

export default function Rooms() {
  const [params, setParams] = useSearchParams();
  const checkIn = params.get('checkIn') || '';
  const checkOut = params.get('checkOut') || '';
  const guests = params.get('guests') || '';
  const typeId = params.get('typeId') || '';
  const dated = checkIn && checkOut;

  const { data: types } = useFetch(getRoomTypes);
  const { data: rooms, loading, error, reload } = useFetch(
    () => (dated ? getAvailableRooms({ checkIn, checkOut, guests: guests || 1, typeId: typeId || undefined }) : getRooms({ guests: guests || undefined, typeId: typeId || undefined, limit: 50 })),
    [checkIn, checkOut, guests, typeId]
  );

  const set = (k) => (e) => { const next = new URLSearchParams(params); e.target.value ? next.set(k, e.target.value) : next.delete(k); setParams(next, { replace: true }); };
  const carry = dated ? `?${new URLSearchParams({ checkIn, checkOut, guests: guests || 1 })}` : '';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl text-pine-900">Rooms &amp; suites</h1>
      <p className="mt-2 text-slate-600">{dated ? 'Showing rooms free for your dates.' : 'Add your dates to see only the rooms you can book.'}</p>

      <form className="card mt-6 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
        <div><label className="label">Check-in</label><input type="date" className="input" min={isoDate(0)} value={checkIn} onChange={set('checkIn')} /></div>
        <div><label className="label">Check-out</label><input type="date" className="input" min={checkIn || isoDate(1)} value={checkOut} onChange={set('checkOut')} /></div>
        <div><label className="label">Guests</label><input type="number" min="1" max="10" className="input" value={guests} onChange={set('guests')} placeholder="Any" /></div>
        <div><label className="label">Room type</label>
          <select className="input" value={typeId} onChange={set('typeId')}><option value="">All types</option>{types?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        </div>
      </form>
      {checkIn && !checkOut && <p className="mt-3 text-sm text-amber-700">Choose a check-out date to check availability.</p>}

      <div className="mt-8">
        {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : !rooms?.length ? (
          <EmptyState title="No rooms match those dates" text="Try different dates, fewer guests or another room type." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{rooms.map((r) => <RoomCard key={r.id} room={r} search={carry} />)}</div>
        )}
      </div>
    </div>
  );
}
