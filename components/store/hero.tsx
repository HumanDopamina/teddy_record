import Image from "next/image";
import Link from "next/link";

import { formatearPrecio } from "@/lib/admin/format";
import type { ProductoCardData } from "./product-card";

export function Hero({ producto }: { producto: ProductoCardData | null }) {
  if (!producto) {
    return (
      <section className="border-b-2 border-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-2 md:items-end md:py-20">
          <div className="space-y-5">
            <p className="sticker w-fit">tienda independiente</p>
            <h1 className="max-w-3xl text-6xl leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
              SONIDO
              <br />
              <span className="text-accent [-webkit-text-stroke:2px_var(--foreground)]">FÍSICO.</span>
              <br />
              CULTURA REAL.
            </h1>
            <p className="max-w-md text-base text-muted-foreground">
              Vinilos, CDs, merch y accesorios. Curado a mano, sin algoritmo.
            </p>
            <Link href="/catalogo" className="btn-spray">
              Ver catálogo
            </Link>
          </div>
          <div className="panel relative aspect-[4/5] overflow-hidden bg-muted">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-marker rotate-[-8deg] text-4xl text-muted-foreground/50">
                poné algo bueno
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-b-2 border-foreground overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 md:items-center md:py-16">
        <div className="space-y-5">
          <p className="sticker w-fit">lanzamiento destacado</p>
          <p className="font-marker text-xl text-muted-foreground">
            {producto.artista ?? producto.categoria.nombre}
          </p>
          <h1 className="max-w-2xl text-5xl leading-[0.9] tracking-tight sm:text-6xl lg:text-7xl">
            {producto.nombre}
          </h1>
          <p className="inline-block border-2 border-foreground bg-background px-3 py-1 text-2xl font-bold">
            {formatearPrecio(producto.precioCentavos)}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={`/producto/${producto.slug}`} className="btn-spray">
              Ver producto
            </Link>
            <Link href="/catalogo" className="btn-outline-raw">
              Explorar catálogo
            </Link>
          </div>
        </div>

        <Link href={`/producto/${producto.slug}`} className="block">
          <div className="panel relative aspect-[4/5] overflow-hidden bg-muted">
            {producto.imagenPrincipal ? (
              <Image
                src={producto.imagenPrincipal}
                alt={producto.nombre}
                fill
                className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Sin imagen
              </div>
            )}
            <div className="absolute bottom-4 right-4 rotate-[-6deg] border-2 border-foreground bg-accent px-3 py-1 font-marker text-lg text-accent-foreground shadow-[3px_3px_0_0_var(--foreground)]">
              hot pick
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
