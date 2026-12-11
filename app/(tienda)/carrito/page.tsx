import Link from "next/link";

export default function CarritoPage() {
  const vacio = true;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 border-b-2 border-foreground pb-6">
        <p className="font-marker text-lg text-muted-foreground">tu selección</p>
        <h1 className="mt-2 text-5xl font-bold tracking-tight sm:text-7xl">Carrito</h1>
      </header>

      {vacio ? (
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
          <section className="space-y-4">
            <div className="border-2 border-foreground p-4 shadow-[4px_4px_0_0_var(--foreground)]">
              <p className="text-sm text-muted-foreground">Ítem del carrito (layout)</p>
            </div>
          </section>

          <aside className="panel h-fit p-5">
            <h2 className="text-2xl font-bold">Resumen</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Envío</span>
                <span>Calculado al finalizar</span>
              </div>
              <div className="flex justify-between border-t-2 border-foreground pt-2 font-bold">
                <span>Total</span>
                <span>$0.00</span>
              </div>
            </div>
            <button type="button" className="btn-spray mt-5 w-full">
              Finalizar compra
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
