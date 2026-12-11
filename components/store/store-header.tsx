"use client";

import Link from "next/link";

import { useCart } from "@/lib/store/cart";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
];

export function StoreHeader() {
  const { count } = useCart();
  return (
    <header className="border-b-2 border-foreground bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="group leading-none">
          <span className="block font-heading text-3xl tracking-wide text-foreground sm:text-4xl">
            TEDDY
            <span className="text-accent">/</span>
            RECORD
          </span>
          <span className="font-marker text-sm text-muted-foreground">
            vinilos, cds & ruido
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden md:block">
          <ul className="flex flex-wrap items-center gap-6 text-sm font-bold uppercase tracking-[0.14em]">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="decoration-accent decoration-4 underline-offset-4 hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/carrito"
            className="inline-flex items-center gap-2 border-2 border-foreground px-3 py-2 text-sm font-bold uppercase tracking-wide shadow-[3px_3px_0_0_var(--foreground)] transition-transform hover:-translate-x-px hover:-translate-y-px"
          >
            Carrito <span className="bg-accent px-1.5 text-accent-foreground">{count}</span>
          </Link>
        </div>
      </div>

      <nav aria-label="Navegación móvil" className="border-t-2 border-foreground px-4 py-3 md:hidden">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold uppercase tracking-[0.14em]">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="hover:underline">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
