import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag } from 'lucide-react';
import FoodCard from '../components/food/FoodCard';
import { PageLoader, EmptyState, ErrorState } from '../components/common/Feedback';
import useFetch from '../hooks/useFetch';
import { getFood, getCategories } from '../services/foodService';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';

export default function FoodMenu() {
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const { count, subtotal } = useCart();
  const { money } = useConfig();
  const { data: cats } = useFetch(getCategories);
  const { data: items, loading, error, reload } = useFetch(getFood);

  const filtered = useMemo(() => (items || []).filter((i) => (!cat || i.categoryId === cat) && (!q || `${i.name} ${i.description}`.toLowerCase().includes(q.toLowerCase()))), [items, cat, q]);
  const tab = (active) => `rounded-full px-4 py-1.5 text-sm font-semibold ${active ? 'bg-pine-900 text-white' : 'bg-white text-pine-900 border border-pine-200 hover:border-pine-700'}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-28 sm:px-6">
      <h1 className="text-4xl text-pine-900">Restaurant menu</h1>
      <p className="mt-2 text-slate-600">Order for the restaurant or have it brought to your room.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categories">
          <button className={tab(!cat)} onClick={() => setCat('')}>All</button>
          {cats?.map((c) => <button key={c.id} className={tab(cat === c.id)} onClick={() => setCat(c.id)}>{c.name}</button>)}
        </div>
        <div className="relative ml-auto w-full sm:w-64"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><input className="input !pl-9" placeholder="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search dishes" /></div>
      </div>

      <div className="mt-8">
        {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : !filtered.length ? <EmptyState title="Nothing matches" text="Try another category or search term." /> : (
          <div className="grid gap-5 md:grid-cols-2">{filtered.map((i) => <FoodCard key={i.id} item={i} />)}</div>
        )}
      </div>

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-pine-200 bg-white/95 p-3 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-1 sm:px-3">
            <p className="text-sm"><strong>{count}</strong> item{count > 1 ? 's' : ''} · <strong>{money(subtotal)}</strong></p>
            <Link to="/cart" className="btn btn-primary btn-sm"><ShoppingBag className="h-4 w-4" /> View cart</Link>
          </div>
        </div>
      )}
    </div>
  );
}
