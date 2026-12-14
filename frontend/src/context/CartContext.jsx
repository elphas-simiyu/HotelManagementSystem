import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'hms_cart';

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

// Items are stored as { item: {id,name,price,imageUrl}, quantity }. Prices shown here are for display;
// the server recalculates every total from the database when the order is placed.
export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage unavailable */ } }, [lines]);

  const value = useMemo(() => ({
    lines,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + Math.round(Number(l.item.price) * 100) * l.quantity, 0) / 100,
    add: (item, quantity = 1) => setLines((cur) => {
      const found = cur.find((l) => l.item.id === item.id);
      if (found) return cur.map((l) => (l.item.id === item.id ? { ...l, quantity: Math.min(l.quantity + quantity, 50) } : l));
      return [...cur, { item: { id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl }, quantity }];
    }),
    setQuantity: (id, quantity) => setLines((cur) => (quantity < 1 ? cur.filter((l) => l.item.id !== id) : cur.map((l) => (l.item.id === id ? { ...l, quantity: Math.min(quantity, 50) } : l)))),
    remove: (id) => setLines((cur) => cur.filter((l) => l.item.id !== id)),
    clear: () => setLines([]),
  }), [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
