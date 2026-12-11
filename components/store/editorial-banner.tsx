import Link from "next/link";

export function EditorialBanner() {
  return (
    <section className="border-b-2 border-foreground bg-accent text-accent-foreground">
      <div className="mx-auto grid max-w-7xl md:grid-cols-2">
        <div className="relative flex min-h-72 items-center justify-center overflow-hidden border-b-2 border-foreground p-10 md:min-h-[28rem] md:border-b-0 md:border-r-2">
          <div className="absolute inset-0 opacity-20 [background-image:repeating-linear-gradient(-45deg,#151515_0,#151515_2px,transparent_2px,transparent_14px)]" />
          <div className="relative text-center">
            <p className="font-heading text-7xl leading-none sm:text-8xl md:text-9xl">
              CRATE
              <br />
              DIG
              <br />
              GING
            </p>
            <p className="font-marker mt-4 rotate-[-6deg] text-2xl">find your sound</p>
          </div>
        </div>
        <div className="flex flex-col justify-center gap-5 px-6 py-12 md:px-12">
          <p className="font-marker text-xl">selección editorial</p>
          <h2 className="text-4xl font-bold leading-[0.95] tracking-tight sm:text-5xl">
            Discos que merecen girar.
          </h2>
          <p className="max-w-md text-sm leading-7 text-accent-foreground/80">
            Una curaduría de vinilos, CDs y piezas de merch para fans que escuchan de verdad.
            Explora el catálogo completo y encuentra tu próximo favorito.
          </p>
          <div>
            <Link
              href="/catalogo"
              className="inline-flex items-center justify-center border-2 border-foreground bg-foreground px-5 py-3 text-sm font-bold uppercase tracking-wide text-background shadow-[4px_4px_0_0_rgba(245,241,232,0.6)] transition-transform hover:-translate-x-px hover:-translate-y-px"
            >
              Explorar catálogo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
