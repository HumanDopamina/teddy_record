"use client";

import { useState } from "react";

import { useCart, type CartItem } from "@/lib/store/cart";

type Props = {
  product: Omit<CartItem, "cantidad">;
};

export function AddToCart({ product }: Props) {
  const { addItem } = useCart();
  const [cantidad, setCantidad] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const agotado = product.stock === 0;

  function handleAdd() {
    if (agotado) return;
    addItem({ ...product, cantidad });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <div className="space-y-4 border-t-2 border-foreground pt-6">
      <div className="flex items-center gap-3">
        <label htmlFor="cantidad" className="text-sm font-bold uppercase tracking-wide">
          Cantidad
        </label>
        <input
          id="cantidad"
          name="cantidad"
          type="number"
          min={1}
          max={Math.max(1, product.stock)}
          value={agotado ? 0 : cantidad}
          disabled={agotado}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (Number.isNaN(next)) return;
            setCantidad(Math.max(1, Math.min(Math.floor(next), Math.max(1, product.stock))));
          }}
          className="w-20 border-2 border-foreground bg-background px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-accent"
        />
      </div>
      <button
        type="button"
        disabled={agotado}
        onClick={handleAdd}
        className="btn-spray w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {agotado ? "Agotado" : justAdded ? "Agregado ✓" : "Agregar al carrito"}
      </button>
      {justAdded ? (
        <p className="font-marker text-sm text-muted-foreground" aria-live="polite">
          Listo. Está en tu carrito.
        </p>
      ) : null}
    </div>
  );
}
