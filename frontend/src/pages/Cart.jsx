import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import Img from '../components/common/Img';
import { EmptyState } from '../components/common/Feedback';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';

export default function Cart() {
  const { lines, subtotal, setQuantity, remove, clear } = useCart();
  const { money } = useConfig();

  if (!lines.length) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Your cart is empty" text="Browse the menu and add a few dishes." action={<Link to="/food" className="btn btn-primary">View Food Menu</Link>} /></div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-end justify-between"><h1 className="text-4xl text-pine-900">Your cart</h1><button className="text-sm font-semibold text-red-700 hover:underline" onClick={clear}>Clear cart</button></div>
      <ul className="card mt-6 divide-y divide-slate-200">
        {lines.map(({ item, quantity }) => (
          <li key={item.id} className="flex items-center gap-4 p-4">
            <Img src={item.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1"><p className="truncate font-semibold text-pine-900">{item.name}</p><p className="text-sm text-slate-500">{money(item.price)} each</p></div>
            <div className="flex items-center gap-2" role="group" aria-label={`Quantity of ${item.name}`}>
              <button className="btn btn-outline btn-sm !px-2" aria-label="Decrease" onClick={() => setQuantity(item.id, quantity - 1)}><Minus className="h-4 w-4" /></button>
              <span className="w-6 text-center font-semibold">{quantity}</span>
              <button className="btn btn-outline btn-sm !px-2" aria-label="Increase" onClick={() => setQuantity(item.id, quantity + 1)}><Plus className="h-4 w-4" /></button>
            </div>
            <p className="w-24 text-right font-semibold">{money(Number(item.price) * quantity)}</p>
            <button aria-label={`Remove ${item.name}`} className="rounded p-2 text-red-700 hover:bg-red-50" onClick={() => remove(item.id)}><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Link to="/food" className="btn btn-outline">Add more</Link>
        <div className="flex items-center gap-5"><p className="text-lg">Subtotal <strong className="text-pine-900">{money(subtotal)}</strong></p><Link to="/checkout" className="btn btn-brass">Checkout</Link></div>
      </div>
    </div>
  );
}
