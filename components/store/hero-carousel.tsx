"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { formatearPrecio } from "@/lib/admin/format";
import type { ProductoCardData } from "./product-card";

const AUTOPLAY_MS = 3500;

export function HeroCarousel({ productos }: { productos: ProductoCardData[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const timerRef = useRef<number | null>(null);

  const count = productos.length;

  const goTo = useCallback(
    (next: number) => {
      setIndex((next % count) + (next < 0 ? count : 0));
    },
    [count],
  );

  const prev = useCallback(() => {
    setIndex((current) => (current - 1 + count) % count);
  }, [count]);

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % count);
  }, [count]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (count <= 1 || paused || reduceMotion) return;

    timerRef.current = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTOPLAY_MS);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [count, paused, reduceMotion, index]);

  if (count === 0) return null;

  return (
    <section
      className="relative overflow-hidden border-b-2 border-foreground"
      role="region"
      aria-roledescription="carousel"
      aria-label="Lanzamientos destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget;
        if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) {
          return;
        }
        setPaused(false);
      }}
    >
      <div className="overflow-hidden">
        <div
          className="flex motion-reduce:transition-none transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {productos.map((producto, slideIndex) => (
            <div
              key={producto.slug}
              className="w-full shrink-0"
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} de ${count}`}
              aria-hidden={slideIndex !== index}
            >
              <div
                className={`mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-2 md:items-center md:py-10 ${
                  count > 1 ? "pb-20 md:pb-20" : ""
                }`}
              >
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
                    <Link
                      href={`/producto/${producto.slug}`}
                      className="btn-spray"
                      tabIndex={slideIndex === index ? 0 : -1}
                    >
                      Ver producto
                    </Link>
                    <Link
                      href="/catalogo"
                      className="btn-outline-raw"
                      tabIndex={slideIndex === index ? 0 : -1}
                    >
                      Explorar catálogo
                    </Link>
                  </div>
                </div>

                <Link
                  href={`/producto/${producto.slug}`}
                  className="block"
                  tabIndex={slideIndex === index ? 0 : -1}
                  aria-label={`Ver ${producto.nombre}`}
                >
                  <div className="panel relative aspect-[4/5] max-h-[46vh] overflow-hidden bg-muted sm:max-h-[52vh] md:aspect-auto md:h-[min(60vh,560px)] md:max-h-none">
                    {producto.imagenPrincipal ? (
                      <Image
                        src={producto.imagenPrincipal}
                        alt={producto.nombre}
                        fill
                        className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority={slideIndex === 0}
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
            </div>
          ))}
        </div>
      </div>

      {count > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10">
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-4">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                className="inline-flex size-10 items-center justify-center border-2 border-foreground bg-background text-foreground shadow-[3px_3px_0_0_var(--foreground)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none"
                aria-label="Producto destacado anterior"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={next}
                className="inline-flex size-10 items-center justify-center border-2 border-foreground bg-background text-foreground shadow-[3px_3px_0_0_var(--foreground)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none"
                aria-label="Siguiente producto destacado"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            <div className="pointer-events-auto flex items-center gap-2" aria-label="Posición del carrusel">
              {productos.map((producto, dotIndex) => (
                <button
                  key={producto.slug}
                  type="button"
                  onClick={() => goTo(dotIndex)}
                  className={`size-3 border-2 border-foreground transition-colors ${
                    dotIndex === index ? "bg-accent" : "bg-background hover:bg-muted"
                  }`}
                  aria-label={`Ir al producto ${dotIndex + 1}`}
                  aria-current={dotIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <p className="font-marker text-sm text-muted-foreground tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
