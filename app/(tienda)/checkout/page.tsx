"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import { crearPedido, type CheckoutState } from "@/app/(tienda)/checkout/actions";
import { formatearPrecio } from "@/lib/admin/format";
import { useCart } from "@/lib/store/cart";

const initialState: CheckoutState = {};

export default function CheckoutPage() {
  const { items, hydrated, totalCentavos, count, clear } = useCart();
  const router = useRouter();
  const [state, formAction, pending] = useActionState(crearPedido, initialState);

  useEffect(() => {
    if (state.ok && state.orderId) {
      clear();
      router.push(`/checkout/gracias?id=${state.orderId}`);
    }
  }, [state.ok, state.orderId, clear, router]);

  const itemsPayload = JSON.stringify(items.map((i) => ({ id: i.id, cantidad: i.cantidad })));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 border-b-2 border-foreground pb-6">
        <p className="font-marker text-lg text-muted-foreground">casi tuyo</p>
        <h1 className="mt-2 text-5xl font-bold tracking-tight sm:text-7xl">Checkout</h1>
      </header>

      {!hydrated ? (
        <div className="border-2 border-dashed border-foreground px-6 py-16 text-center">
          <p className="font-marker text-2xl text-muted-foreground">Cargando...</p>
        </div>
      ) : items.length === 0 && !state.ok ? (
        <div className="border-2 border-dashed border-foreground px-6 py-16 text-center">
          <p className="font-marker text-3xl">tu carrito está vacío</p>
          <p className="mt-3 text-sm text-muted-foreground">Agregá algo antes de finalizar la compra.</p>
          <Link href="/catalogo" className="btn-spray mt-8">Ir al catálogo</Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <section className="panel p-5 sm:p-6">
            <h2 className="text-2xl font-bold">Tus datos</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Proyecto personal: no hay pago online. Coordinamos la entrega/pago después.
            </p>

            <form action={formAction} className="mt-6 space-y-4">
              <input type="hidden" name="items" value={itemsPayload} />
              <input type="hidden" name="pais" value="Argentina" />
              <input type="hidden" name="codigoPostal" value="-" />

              <Field label="Nombre completo *" name="nombreCliente" required placeholder="Tu nombre" error={state.errors?.nombreCliente?.[0]} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email *" name="email" type="email" required placeholder="tu@email.com" error={state.errors?.email?.[0]} />
                <Field label="Teléfono" name="telefono" placeholder="+54 11 ..." error={state.errors?.telefono?.[0]} />
              </div>
              <Field label="Dirección / entrega *" name="direccion" required placeholder="Calle 123 o 'Retiro en persona'" error={state.errors?.direccion?.[0]} />
              <Field label="Ciudad *" name="ciudad" required placeholder="Tu ciudad" error={state.errors?.ciudad?.[0]} />
              <div>
                <label htmlFor="notas" className="mb-1 block text-sm font-bold uppercase tracking-wide">
                  Notas
                </label>
                <textarea
                  id="notas"
                  name="notas"
                  rows={3}
                  placeholder="¿Algo que deba saber? (horario, referencia, etc.)"
                  className="w-full border-2 border-foreground bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              {state.message && !state.ok ? (
                <p className="border-2 border-destructive bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                  {state.message}
                </p>
              ) : null}

              <button type="submit" className="btn-spray w-full" disabled={pending || items.length === 0}>
                {pending ? "Procesando..." : "Confirmar pedido"}
              </button>
            </form>
          </section>

          <aside className="panel h-fit p-5 lg:sticky lg:top-6">
            <h2 className="text-2xl font-bold">Tu pedido</h2>
            <ul className="mt-4 divide-y-2 divide-foreground/10">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden border-2 border-foreground bg-secondary">
                    {item.imagenPrincipal ? (
                      <Image src={item.imagenPrincipal} alt={item.nombre} fill className="object-cover" sizes="56px" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.nombre}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.cantidad} × {formatearPrecio(item.precioCentavos)}
                    </p>
                  </div>
                  <p className="text-sm font-bold">{formatearPrecio(item.precioCentavos * item.cantidad)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t-2 border-foreground pt-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Ítems ({count})</span>
                <span>{formatearPrecio(totalCentavos)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Envío</span>
                <span>A coordinar</span>
              </div>
              <div className="flex justify-between gap-4 border-t-2 border-foreground pt-3 text-base font-bold">
                <span>Total</span>
                <span>{formatearPrecio(totalCentavos)}</span>
              </div>
            </div>
            <Link href="/carrito" className="mt-4 block text-center text-sm font-bold uppercase tracking-wide underline decoration-2 underline-offset-4">
              Volver al carrito
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  error,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  error?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-bold uppercase tracking-wide">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full border-2 border-foreground bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
      />
      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
