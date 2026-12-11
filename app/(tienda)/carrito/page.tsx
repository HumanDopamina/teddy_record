"use client";

import Image from "next/image";
import Link from "next/link";

import { formatearPrecio } from "@/lib/admin/format";
import { useCart } from "@/lib/store/cart";

const TIPO_LABEL: Record<string, string> = {
  vinilo: "Vinilo",
  cd: "CD",
  merch: "Merch",
  accesorio: "Accesorio",
};

export default function CarritoPage() {
  const { items, hydrated, updateCantidad, removeItem, clear, totalCentavos, count } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-foreground pb-6">
        <div>
          <p className="font-marker text-lg text-muted-foreground">tu selección</p>
          <h1 className="mt-2 text-5xl font-bold tracking-tight sm:text-7xl">Carrito</h1>
        </div>
        {hydrated && items.length > 0 ? (
          <button
            type="button"
            onClick={clear}
            className="text-sm font-bold uppercase tracking-wide text-muted-foreground underline decoration-2 underline-offset-4 hover:text-foreground"
          >
            Vaciar carrito
          </button>
        ) : null}
      </header>

      {!hydrated ? (
        <div className="border-2 border-dashed border-foreground px-6 py-16 text-center">
          <p className="font-marker text-2xl text-muted-foreground">Cargando carrito...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="border-2 border-dashed border-foreground px-6 py-16 text-center">
          <p className="font-marker text-3xl">nada por acá...</p>
          <p className="mt-3 text-lg font-bold uppercase">Tu carrito está vacío</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Cuando agregues productos, aparecerán aquí.
          </p>
          <Link href="/catalogo" className="btn-spray mt-8">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <section className="space-y-4" aria-label="Productos en el carrito">
            {items.map((item) => (
              <article
                key={item.id}
                className="grid grid-cols-[96px_1fr] gap-4 border-2 border-foreground bg-background p-4 shadow-[4px_4px_0_0_var(--foreground)] sm:grid-cols-[120px_1fr_auto]"
              >
                <Link
                  href={`/producto/${item.slug}`}
                  className="relative aspect-square self-start overflow-hidden border-2 border-foreground bg-secondary"
                >
                  {item.imagenPrincipal ? (
                    <Image
                      src={item.imagenPrincipal}
                      alt={item.nombre}
                      fill
                      className="object-cover"
                      sizes="120px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-2 text-center font-marker text-sm text-muted-foreground">
                      sin imagen
                    </div>
                  )}
                </Link>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    {TIPO_LABEL[item.tipo] ?? item.tipo}
                    {item.artista ? ` · ${item.artista}` : ""}
                  </p>
                  <Link
                    href={`/producto/${item.slug}`}
                    className="mt-1 block text-lg font-bold leading-tight hover:underline"
                  >
                    {item.nombre}
                  </Link>
                  <p className="mt-2 text-sm font-bold">{formatearPrecio(item.precioCentavos)}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Cant.
                      <input
                        type="number"
                        min={1}
                        max={Math.max(1, item.stock)}
                        value={item.cantidad}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          if (Number.isNaN(next)) return;
                          updateCantidad(item.id, next);
                        }}
                        className="ml-2 w-16 border-2 border-foreground bg-background px-2 py-1 text-sm font-bold text-foreground outline-none focus:ring-2 focus:ring-accent"
                        aria-label={`Cantidad de ${item.nombre}`}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-xs font-bold uppercase tracking-wide text-muted-foreground underline decoration-2 underline-offset-4 hover:text-destructive"
                    >
                      Quitar
                    </button>
                  </div>
                  {item.stock > 0 && item.cantidad >= item.stock ? (
                    <p className="mt-2 text-xs text-muted-foreground">Máximo disponible: {item.stock}</p>
                  ) : null}
                </div>

                <div className="col-span-2 flex items-start justify-between gap-4 sm:col-span-1 sm:block sm:text-right">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground sm:mb-1">Subtotal</p>
                  <p className="text-lg font-bold">
                    {formatearPrecio(item.precioCentavos * item.cantidad)}
                  </p>
                </div>
              </article>
            ))}
          </section>

          <aside className="panel h-fit p-5 lg:sticky lg:top-6">
            <h2 className="text-2xl font-bold">Resumen</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  Productos ({count} {count === 1 ? "ítem" : "ítems"})
                </span>
                <span>{formatearPrecio(totalCentavos)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Envío</span>
                <span className="text-right">Calculado al finalizar</span>
              </div>
              <div className="flex justify-between gap-4 border-t-2 border-foreground pt-3 text-base font-bold">
                <span>Total</span>
                <span>{formatearPrecio(totalCentavos)}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn-spray mt-5 block w-full text-center">
              Finalizar compra
            </Link>
            <p className="mt-3 text-xs text-muted-foreground">
              * Proyecto personal: el pago/entrega se coordina después de confirmar.
            </p>
            <Link
              href="/catalogo"
              className="mt-4 block text-center text-sm font-bold uppercase tracking-wide underline decoration-2 underline-offset-4"
            >
              Seguir comprando
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
