import Image from "next/image";
import Link from "next/link";

import { formatearPrecio } from "@/lib/admin/format";

export type ProductoCardData = {
  nombre: string;
  slug: string;
  precioCentavos: number;
  precioAnteriorCentavos: number | null;
  imagenPrincipal: string;
  artista: string | null;
  stock: number;
  categoria: { nombre: string; slug: string };
};

export function ProductCard({ producto }: { producto: ProductoCardData }) {
  const agotado = producto.stock === 0;

  return (
    <article className="group flex flex-col">
      <Link href={`/producto/${producto.slug}`} className="block">
        <div className="panel relative aspect-square overflow-hidden bg-muted transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
          {producto.imagenPrincipal ? (
            <Image
              src={producto.imagenPrincipal}
              alt={producto.nombre}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center">
              <span className="font-marker rotate-[-8deg] text-2xl text-muted-foreground/50">
                no image
              </span>
            </div>
          )}
          {agotado ? (
            <span className="absolute left-2 top-2 rotate-[-4deg] border-2 border-foreground bg-background px-2 py-1 text-xs font-bold uppercase">
              Agotado
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1 pt-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {producto.artista ?? producto.categoria.nombre}
        </p>
        <h3 className="text-base font-bold leading-tight uppercase">
          <Link href={`/producto/${producto.slug}`} className="hover:underline decoration-accent decoration-4 underline-offset-2">
            {producto.nombre}
          </Link>
        </h3>
        <div className="mt-auto flex items-center gap-2 pt-2 text-sm">
          <span className="border-2 border-foreground bg-accent px-2 py-0.5 font-bold text-accent-foreground">
            {formatearPrecio(producto.precioCentavos)}
          </span>
          {producto.precioAnteriorCentavos ? (
            <span className="text-muted-foreground line-through">
              {formatearPrecio(producto.precioAnteriorCentavos)}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
