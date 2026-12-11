import { CategoryTiles } from "@/components/store/category-tiles";
import { EditorialBanner } from "@/components/store/editorial-banner";
import { Hero } from "@/components/store/hero";
import { ProductGrid } from "@/components/store/product-grid";
import { SectionHeading } from "@/components/store/section-heading";
import { getProductosDestacados, getProductosNovedades } from "@/lib/store/queries";

export const instant = false;

export default async function HomePage() {
  const [destacados, novedades] = await Promise.all([
    getProductosDestacados(6),
    getProductosNovedades(4),
  ]);

  const heroProductos = destacados.length > 0 ? destacados : novedades.slice(0, 6);

  return (
    <>
      <Hero productos={heroProductos} />

      <CategoryTiles />

      <section className="border-b-2 border-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <SectionHeading
            title="Novedades"
            description="Lo último que llegó a la tienda."
            href="/catalogo?orden=recientes"
          />
          <ProductGrid productos={novedades} />
        </div>
      </section>

      <EditorialBanner />

      <section>
        <div className="mx-auto max-w-7xl px-4 py-12">
          <SectionHeading
            title="Selección destacada"
            description="Piezas elegidas para no perdértelas."
            href="/catalogo"
          />
          <ProductGrid productos={destacados.length > 0 ? destacados.slice(0, 4) : novedades} />
        </div>
      </section>
    </>
  );
}
