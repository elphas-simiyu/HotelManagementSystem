import { Link } from 'react-router-dom';
import { Wifi, Waves, Utensils, Car, Wind, ConciergeBell, Quote, Phone, Mail, MapPin } from 'lucide-react';
import RoomCard from '../rooms/RoomCard';
import Img from '../common/Img';
import { PageLoader } from '../common/Feedback';
import useFetch from '../../hooks/useFetch';
import { getRooms } from '../../services/roomService';
import { getFood } from '../../services/foodService';
import { useConfig } from '../../context/ConfigContext';
import { site } from '../../utils/site';

const Heading = ({ title, text, action }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
    <div className="max-w-xl"><h2 className="text-3xl text-pine-900 sm:text-4xl">{title}</h2>{text && <p className="mt-2 text-slate-600">{text}</p>}</div>
    {action}
  </div>
);
const Section = ({ id, className = '', children }) => <section id={id} className={`mx-auto max-w-7xl px-4 py-16 sm:px-6 ${className}`}>{children}</section>;

export function Intro() {
  return (
    <Section className="grid items-center gap-10 pt-24 md:grid-cols-2">
      <div>
        <h2 className="text-3xl text-pine-900 sm:text-4xl">A small hotel that does the simple things properly</h2>
        <p className="mt-4 text-slate-700">Every room is cleaned the same morning you arrive, breakfast is cooked to order, and the front desk answers the phone at any hour. Book online, pay securely, and your confirmation arrives in minutes.</p>
        <Link to="/rooms" className="btn btn-primary mt-6">See rooms and prices</Link>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Img src={site.gallery[0]} alt="Guest room" className="aspect-[3/4] w-full rounded-xl object-cover" />
        <Img src={site.gallery[1]} alt="Restaurant dish" className="mt-8 aspect-[3/4] w-full rounded-xl object-cover" />
      </div>
    </Section>
  );
}

export function FeaturedRooms() {
  const { data, loading } = useFetch(() => getRooms({ featured: true, limit: 3 }));
  return (
    <Section id="rooms">
      <Heading title="Featured rooms" text="Our guests' favourites, with the best views and the most space." action={<Link to="/rooms" className="btn btn-outline">All rooms</Link>} />
      {loading ? <PageLoader /> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data?.map((r) => <RoomCard key={r.id} room={r} />)}</div>
      )}
    </Section>
  );
}

const amenities = [[Wifi, 'Fast WiFi', 'Free in every room and public area'], [Waves, 'Pool & garden', 'Open from sunrise to late evening'], [Utensils, 'Restaurant', 'Breakfast, lunch and dinner daily'], [ConciergeBell, 'Room service', 'Order from the app, delivered to your door'], [Car, 'Secure parking', 'Free for all guests'], [Wind, 'Air conditioning', 'Individual control in every room']];
export function Amenities() {
  return (
    <div className="bg-pine-900 text-white">
      <Section>
        <h2 className="mb-10 max-w-xl text-3xl sm:text-4xl">Everything included, nothing to ask for twice</h2>
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map(([Icon, title, text]) => (
            <div key={title} className="flex gap-4"><Icon className="mt-1 h-6 w-6 shrink-0 text-brass-500" /><div><h3 className="font-sans text-base font-semibold">{title}</h3><p className="text-sm text-pine-200">{text}</p></div></div>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function FoodPreview() {
  const { money } = useConfig();
  const { data, loading } = useFetch(() => getFood({ available: true }));
  return (
    <Section id="restaurant">
      <Heading title="From our kitchen" text="Eat in the restaurant or have it brought to your room." action={<Link to="/food" className="btn btn-outline">View Food Menu</Link>} />
      {loading ? <PageLoader /> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data?.slice(0, 3).map((f) => (
            <Link key={f.id} to="/food" className="card group overflow-hidden">
              <Img src={f.imageUrl} alt={f.name} className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="flex items-start justify-between gap-3 p-4"><div><h3 className="text-lg text-pine-900">{f.name}</h3><p className="line-clamp-2 text-sm text-slate-600">{f.description}</p></div><span className="font-semibold text-pine-900">{money(f.price)}</span></div>
            </Link>
          ))}
        </div>
      )}
    </Section>
  );
}

export function Gallery() {
  return (
    <Section id="gallery" className="pt-0">
      <Heading title="Around the hotel" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {site.gallery.map((src, i) => <Img key={src} src={src} alt={`Hotel gallery photo ${i + 1}`} className={`w-full rounded-xl object-cover ${i % 4 === 0 ? 'aspect-[4/5]' : 'aspect-square'}`} />)}
      </div>
    </Section>
  );
}

const reviews = [['Amara O.', 'Business trip', 'Quiet, spotless and the breakfast was the best part of my week. Checking in took two minutes.'], ['Daniel & Grace', 'Anniversary weekend', 'We ordered dinner to the room on the first night and never needed to go out. Thoughtful staff.'], ['Tomás R.', 'Family stay', 'The family room fit all five of us comfortably, and the kids loved the pool.']];
export function Testimonials() {
  return (
    <div className="bg-pine-50">
      <Section>
        <Heading title="What guests say" />
        <div className="grid gap-6 md:grid-cols-3">
          {reviews.map(([name, trip, text]) => (
            <figure key={name} className="card p-6"><Quote className="h-6 w-6 text-brass-500" /><blockquote className="mt-3 text-slate-700">{text}</blockquote><figcaption className="mt-4 text-sm"><span className="font-semibold text-pine-900">{name}</span> <span className="text-slate-500">— {trip}</span></figcaption></figure>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function Contact() {
  return (
    <Section id="contact" className="grid gap-8 md:grid-cols-2">
      <div>
        <h2 className="text-3xl text-pine-900 sm:text-4xl">Find us</h2>
        <ul className="mt-6 space-y-4 text-slate-700">
          <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 text-brass-600" /> {site.address}</li>
          <li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 text-brass-600" /> {site.phone}</li>
          <li className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 text-brass-600" /> {site.email}</li>
        </ul>
        <p className="mt-6 text-sm text-slate-600">Check-in from 14:00 · Check-out by 11:00 · Front desk open 24 hours.</p>
      </div>
      <div className="min-h-72 overflow-hidden rounded-xl border border-pine-100 bg-pine-50">
        {site.mapEmbedUrl ? <iframe title="Hotel location map" src={site.mapEmbedUrl} className="h-full min-h-72 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : (
          <div className="flex h-full min-h-72 items-center justify-center p-6 text-center text-sm text-pine-700">Map not configured yet. Set <code className="mx-1 rounded bg-white px-1">VITE_MAP_EMBED_URL</code> to show your location here.</div>
        )}
      </div>
    </Section>
  );
}
