import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Field from '../components/common/Field';
import { Spinner } from '../components/common/Feedback';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { createOrder } from '../services/orderService';
import { payAndRedirect } from '../services/paymentService';
import { errorMessage } from '../services/api';

export default function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const { money, expiryMinutes } = useConfig();
  const navigate = useNavigate();
  const [f, setF] = useState({ orderType: 'DINE_IN', roomNumber: '', notes: '' });
  const [busy, setBusy] = useState(false);

  if (!lines.length && !busy) return <Navigate to="/cart" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    let order;
    try {
      order = (await createOrder({ items: lines.map((l) => ({ foodItemId: l.item.id, quantity: l.quantity })), orderType: f.orderType, roomNumber: f.orderType === 'ROOM_SERVICE' ? f.roomNumber : undefined, notes: f.notes || undefined })).data;
      clear();
    } catch (err) { toast.error(errorMessage(err)); setBusy(false); return; }
    try { await payAndRedirect('food_order', order.id); } catch (err) {
      toast.error(`${errorMessage(err)} You can pay from My account within ${expiryMinutes} minutes.`);
      navigate('/account?tab=orders');
    }
  };

  const choice = (value, title, text) => (
    <label className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${f.orderType === value ? 'border-pine-700 bg-pine-50' : 'border-slate-300'}`}>
      <input type="radio" name="orderType" className="mt-1" checked={f.orderType === value} onChange={() => setF({ ...f, orderType: value })} />
      <span><span className="block font-semibold text-pine-900">{title}</span><span className="text-sm text-slate-600">{text}</span></span>
    </label>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl text-pine-900">Checkout</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem]">
        <form onSubmit={submit} className="card space-y-5 p-6">
          <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="label">How would you like it?</legend>
            {choice('DINE_IN', 'Dine in', 'Eat in the restaurant')}
            {choice('ROOM_SERVICE', 'Room service', 'Delivered to your room')}
          </fieldset>
          {f.orderType === 'ROOM_SERVICE' && <Field label="Room number"><input className="input" value={f.roomNumber} onChange={(e) => setF({ ...f, roomNumber: e.target.value })} required maxLength="20" /></Field>}
          <Field label="Notes for the kitchen (optional)"><textarea className="input" rows="3" maxLength="500" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Allergies, no onions, extra sauce…" /></Field>
          <button className="btn btn-brass w-full" disabled={busy}>{busy ? <><Spinner /> Preparing payment…</> : `Pay ${money(subtotal)} with Paystack`}</button>
        </form>
        <aside className="card h-fit p-5 text-sm">
          <h2 className="mb-3 text-lg text-pine-900">Order summary</h2>
          <ul className="space-y-2">{lines.map(({ item, quantity }) => <li key={item.id} className="flex justify-between gap-3"><span>{quantity} × {item.name}</span><span>{money(Number(item.price) * quantity)}</span></li>)}</ul>
          <hr className="my-3 border-slate-200" />
          <p className="flex justify-between text-base font-semibold text-pine-900"><span>Total</span><span>{money(subtotal)}</span></p>
          <Link to="/cart" className="mt-3 inline-block text-pine-700 underline">Edit cart</Link>
        </aside>
      </div>
    </div>
  );
}
