import Link from "next/link";

import type { ProductoCardData } from "./product-card";
import { HeroCarousel } from "./hero-carousel";

export function Hero({ productos }: { productos: ProductoCardData[] }) {
  if (productos.length === 0) {
    return (
      <section className="border-b-2 border-foreground">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-2 md:items-end md:py-10">
          <div className="space-y-5">
            <p className="sticker w-fit">tienda independiente</p>
            <h1 className="max-w-3xl text-5xl leading-[0.9] tracking-tight sm:text-6xl lg:text-7xl">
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
          <div className="panel relative aspect-[4/5] max-h-[46vh] overflow-hidden bg-muted sm:max-h-[52vh] md:aspect-auto md:h-[min(60vh,560px)] md:max-h-none">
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

  return <HeroCarousel productos={productos} />;
}
