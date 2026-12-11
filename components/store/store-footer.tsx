import { io } from "next/cache";
import { Suspense } from "react";
import Link from "next/link";

async function CurrentYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

export function StoreFooter() {
  return (
    <footer className="border-t-2 border-foreground bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="space-y-3">
          <p className="font-heading text-3xl leading-none">
            TEDDY<span className="text-accent">/</span>RECORD
          </p>
          <p className="max-w-xs text-sm text-background/75">
            Vinilos, CDs, merch y accesorios. Sonido físico, cultura real. Sin algoritmo.
          </p>
          <p className="font-marker text-lg text-accent">play it loud.</p>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">Tienda</p>
          <ul className="space-y-2 text-sm text-background/80">
            <li><Link href="/catalogo?tipo=vinilo" className="hover:text-accent">Vinilos</Link></li>
            <li><Link href="/catalogo?tipo=cd" className="hover:text-accent">CDs</Link></li>
            <li><Link href="/catalogo?tipo=merch" className="hover:text-accent">Merch</Link></li>
            <li><Link href="/catalogo?tipo=accesorio" className="hover:text-accent">Accesorios</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">Ayuda</p>
          <ul className="space-y-2 text-sm text-background/80">
            <li><span>Envíos</span></li>
            <li><span>Contacto</span></li>
            <li><span>Preguntas frecuentes</span></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-accent">Síguenos</p>
          <ul className="space-y-2 text-sm text-background/80">
            <li><span>Instagram</span></li>
            <li><span>Facebook</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-background/20 px-4 py-4 text-center text-xs uppercase tracking-widest text-background/60">
        <p>
          © <Suspense fallback="2026"><CurrentYear /></Suspense> Teddy Record — Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
