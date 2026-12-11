import { notFound } from "next/navigation";

import { Breadcrumb } from "@/components/store/breadcrumb";
import { ProductDetails } from "@/components/store/product-details";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductGrid } from "@/components/store/product-grid";
import { ProductInfo } from "@/components/store/product-info";
import { SectionHeading } from "@/components/store/section-heading";
import { getProductoPorSlug, getProductosRelacionados } from "@/lib/store/queries";

export const instant = false;

const TIPO_LABEL: Record<string, string> = {
  vinilo: "Vinilos",
  cd: "CDs",
  merch: "Merch",
  accesorio: "Accesorios",
};

export default async function ProductoPage(
  props: PageProps<"/producto/[slug]">,
) {
  const { slug } = await props.params;
  const producto = await getProductoPorSlug(slug);

  if (!producto || producto.estado !== "publicado") {
    notFound();
  }

  const relacionados = await getProductosRelacionados({
    productoId: producto.id,
    categoriaId: producto.categoriaId,
    tipo: producto.tipo,
    limit: 4,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Catálogo", href: "/catalogo" },
            {
              label: TIPO_LABEL[producto.tipo] ?? producto.tipo,
              href: `/catalogo?tipo=${producto.tipo}`,
            },
            { label: producto.nombre },
          ]}
        />
      </div>

      <div className="grid gap-10 border-b-2 border-foreground pb-12 lg:grid-cols-2">
        <ProductGallery
          nombre={producto.nombre}
          imagenPrincipal={producto.imagenPrincipal}
          galeria={producto.galeria}
        />
        <ProductInfo producto={producto} />
      </div>

      <div className="border-b-2 border-foreground py-12">
        <ProductDetails producto={producto} />
      </div>

      <section className="py-12">
        <SectionHeading
          title="También te puede interesar"
          description="Más ruido para tu colección."
          href={`/catalogo?tipo=${producto.tipo}`}
        />
        <ProductGrid productos={relacionados} />
      </section>
    </div>
  );
}
