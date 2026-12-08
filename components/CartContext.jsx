'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext({ count: 0, items: {}, add() {}, remove() {}, setQuantity() {}, clear() {} });
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }) {
  const [items, setItems] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('keyforge-cart-v1');
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem('keyforge-cart-v1', JSON.stringify(items));
  }, [items, ready]);

  const add = (product, quantity = 1) => setItems((current) => {
    const previous = current[product.id];
    return { ...current, [product.id]: { product, quantity: (previous?.quantity || 0) + quantity } };
  });
  const remove = (id) => setItems((current) => {
    const next = { ...current };
    delete next[id];
    return next;
  });
  const setQuantity = (id, quantity) => setItems((current) => {
    if (quantity < 1) {
      const next = { ...current };
      delete next[id];
      return next;
    }
    return current[id] ? { ...current, [id]: { ...current[id], quantity } } : current;
  });
  const clear = () => setItems({});
  const count = Object.values(items).reduce((total, item) => total + item.quantity, 0);

  return <Ctx.Provider value={{ count, items, add, remove, setQuantity, clear }}>{children}</Ctx.Provider>;
}
