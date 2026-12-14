import { Link } from 'react-router-dom';
import { Users, BedDouble } from 'lucide-react';
import Img from '../common/Img';
import { useConfig } from '../../context/ConfigContext';

export default function RoomCard({ room, search = '' }) {
  const { money } = useConfig();
  return (
    <article className="card group flex flex-col overflow-hidden">
      <Link to={`/rooms/${room.id}${search}`} className="block aspect-[4/3] overflow-hidden bg-pine-100">
        <Img src={room.images?.[0]?.url} alt={room.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-brass-600">{room.type?.name}</p>
        <h3 className="mt-1 text-xl text-pine-900"><Link to={`/rooms/${room.id}${search}`}>{room.name}</Link></h3>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> Up to {room.maxOccupancy}</span>
          {room.bedConfiguration && <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4" /> {room.bedConfiguration}</span>}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {room.amenities?.slice(0, 3).map((a) => <span key={a} className="rounded-full bg-pine-50 px-2.5 py-0.5 text-xs text-pine-800">{a}</span>)}
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <p><span className="text-xl font-semibold text-pine-900">{money(room.pricePerNight)}</span> <span className="text-sm text-slate-500">/ night</span></p>
          <Link to={`/rooms/${room.id}${search}`} className="btn btn-primary btn-sm">View room</Link>
        </div>
      </div>
    </article>
  );
}
