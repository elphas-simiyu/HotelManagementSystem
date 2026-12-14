import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import Img from '../common/Img';
import { useCart } from '../../context/CartContext';
import { useConfig } from '../../context/ConfigContext';

export default function FoodCard({ item }) {
  const { lines, add, setQuantity } = useCart();
  const { money } = useConfig();
  const qty = lines.find((l) => l.item.id === item.id)?.quantity || 0;

  return (
    <article className={`card flex overflow-hidden ${item.isAvailable ? '' : 'opacity-70'}`}>
      <Img src={item.imageUrl} alt={item.name} className="h-auto w-32 shrink-0 object-cover sm:w-40" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg text-pine-900">{item.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-semibold text-pine-900">{money(item.price)}</span>
          {!item.isAvailable ? <span className="text-sm font-semibold text-red-700">Unavailable</span> : qty > 0 ? (
            <div className="flex items-center gap-2" role="group" aria-label={`Quantity of ${item.name}`}>
              <button className="btn btn-outline btn-sm !px-2" aria-label="Decrease" onClick={() => setQuantity(item.id, qty - 1)}><Minus className="h-4 w-4" /></button>
              <span className="w-6 text-center font-semibold">{qty}</span>
              <button className="btn btn-outline btn-sm !px-2" aria-label="Increase" onClick={() => setQuantity(item.id, qty + 1)}><Plus className="h-4 w-4" /></button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => { add(item); toast.success(`${item.name} added to cart`); }}><ShoppingBag className="h-4 w-4" /> Add</button>
          )}
        </div>
      </div>
    </article>
  );
}
