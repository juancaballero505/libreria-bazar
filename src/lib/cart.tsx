"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Cart = Record<string, number>;

type CartCtx = {
  cart: Cart;
  count: number;
  add: (id: string, max: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const KEY = "libreria-carrito";
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>({});
  const [listo, setListo] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setCart(JSON.parse(raw));
    } catch {
      /* sin almacenamiento disponible */
    }
    setListo(true);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {
      /* sin almacenamiento disponible */
    }
  }, [cart, listo]);

  const add = useCallback((id: string, max: number) => {
    setCart((prev) => {
      const actual = prev[id] ?? 0;
      if (actual >= max) return prev;
      return { ...prev, [id]: actual + 1 };
    });
  }, []);

  const remove = useCallback((id: string) => {
    setCart((prev) => {
      const actual = prev[id] ?? 0;
      if (actual <= 1) {
        const copia = { ...prev };
        delete copia[id];
        return copia;
      }
      return { ...prev, [id]: actual - 1 };
    });
  }, []);

  const clear = useCallback(() => setCart({}), []);

  const count = useMemo(() => Object.values(cart).reduce((s, n) => s + n, 0), [cart]);

  const value = useMemo(
    () => ({ cart, count, add, remove, clear }),
    [cart, count, add, remove, clear]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}