"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  id: number;
  slug: string;
  nombre: string;
  precioCentavos: number;
  imagenPrincipal: string | null;
  tipo: string;
  artista: string | null;
  cantidad: number;
  stock: number;
};

type CartItemInput = Omit<CartItem, "cantidad"> & { cantidad?: number };

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  addItem: (item: CartItemInput) => void;
  updateCantidad: (id: number, cantidad: number) => void;
  removeItem: (id: number) => void;
  clear: () => void;
  count: number;
  totalCentavos: number;
};

const STORAGE_KEY = "teddy-record-cart";

const CartContext = createContext<CartContextValue | null>(null);

function clampCantidad(cantidad: number, stock: number) {
  if (stock <= 0) return 0;
  return Math.max(1, Math.min(Math.floor(cantidad), stock));
}

function sanitizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const items: CartItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.id !== "number" || typeof r.slug !== "string" || typeof r.nombre !== "string") continue;
    if (typeof r.precioCentavos !== "number" || typeof r.stock !== "number") continue;
    const stock = Math.max(0, Math.floor(r.stock));
    const cantidad = clampCantidad(typeof r.cantidad === "number" ? r.cantidad : 1, stock);
    if (cantidad <= 0) continue;
    items.push({
      id: r.id,
      slug: r.slug,
      nombre: r.nombre,
      precioCentavos: Math.max(0, Math.floor(r.precioCentavos)),
      imagenPrincipal: typeof r.imagenPrincipal === "string" ? r.imagenPrincipal : null,
      tipo: typeof r.tipo === "string" ? r.tipo : "",
      artista: typeof r.artista === "string" ? r.artista : null,
      cantidad,
      stock,
    });
  }
  return items;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(sanitizeItems(JSON.parse(raw)));
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota/storage errors
    }
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const addItem: CartContextValue["addItem"] = (input) => {
      setItems((prev) => {
        const existing = prev.find((p) => p.id === input.id);
        const cantidadToAdd = Math.max(1, Math.floor(input.cantidad ?? 1));
        if (existing) {
          return prev.map((p) =>
            p.id === input.id
              ? {
                  ...p,
                  // refresh mutable fields (price/stock/name/image) in case they changed
                  nombre: input.nombre,
                  slug: input.slug,
                  precioCentavos: input.precioCentavos,
                  imagenPrincipal: input.imagenPrincipal,
                  tipo: input.tipo,
                  artista: input.artista,
                  stock: input.stock,
                  cantidad: clampCantidad(p.cantidad + cantidadToAdd, input.stock),
                }
              : p,
          );
        }
        const cantidad = clampCantidad(cantidadToAdd, input.stock);
        if (cantidad <= 0) return prev;
        return [...prev, { ...input, cantidad }];
      });
    };

    const updateCantidad: CartContextValue["updateCantidad"] = (id, cantidad) => {
      setItems((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, cantidad: clampCantidad(cantidad, p.stock) } : p,
        ),
      );
    };

    const removeItem: CartContextValue["removeItem"] = (id) => {
      setItems((prev) => prev.filter((p) => p.id !== id));
    };

    const clear: CartContextValue["clear"] = () => setItems([]);

    const count = items.reduce((sum, p) => sum + p.cantidad, 0);
    const totalCentavos = items.reduce((sum, p) => sum + p.cantidad * p.precioCentavos, 0);

    return { items, hydrated, addItem, updateCantidad, removeItem, clear, count, totalCentavos };
  }, [items, hydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>.");
  return ctx;
}
