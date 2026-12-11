import { CatalogFilters } from "@/components/store/catalog-filters";
import { CatalogSort } from "@/components/store/catalog-sort";
import { ProductGrid } from "@/components/store/product-grid";
import { Pagination } from "@/components/admin/pagination";
import { getCatalogo, getCategoriasStore, PRODUCTOS_POR_PAGINA } from "@/lib/store/queries";

export const instant = false;

function primerValor(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogoPage(
  props: PageProps<"/catalogo">,
) {
  const searchParams = await props.searchParams;

  const q = primerValor(searchParams.q)?.trim() || undefined;
  const tipo = primerValor(searchParams.tipo) || undefined;
  const categoria = primerValor(searchParams.categoria) || undefined;
  const stock = primerValor(searchParams.stock) as "disponible" | "agotado" | undefined;
  const orden = primerValor(searchParams.orden) as
    | "recientes"
    | "precio-asc"
    | "precio-desc"
    | "nombre"
    | undefined;
  const page = Number(primerValor(searchParams.page)) || 1;

  const [{ productos, total, page: paginaActual }, categorias] = await Promise.all([
    getCatalogo({ q, tipo, categoria, stock, orden, page }),
    getCategoriasStore(),
  ]);

  const titulo =
    tipo === "vinilo"
      ? "Vinilos"
      : tipo === "cd"
        ? "CDs"
        : tipo === "merch"
          ? "Merch"
          : tipo === "accesorio"
            ? "Accesorios"
            : "Catálogo";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 border-b-2 border-foreground pb-6">
        <p className="font-marker text-lg text-muted-foreground">la colección</p>
        <h1 className="mt-2 text-5xl font-bold tracking-tight sm:text-7xl">{titulo}</h1>
        <p className="mt-3 inline-block border-2 border-foreground bg-accent px-2 py-1 text-sm font-bold uppercase tracking-wide">
          {total} {total === 1 ? "producto" : "productos"}
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Filtra, busca y encuentra tu próxima joya.
        </p>
        <CatalogSort
          orden={orden}
          baseParams={{ q, tipo, categoria, stock }}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <CatalogFilters
          categorias={categorias}
          valores={{ q, tipo, categoria, stock, orden }}
        />

        <div>
          <ProductGrid productos={productos} />
          <Pagination
            basePath="/catalogo"
            page={paginaActual}
            total={total}
            perPage={PRODUCTOS_POR_PAGINA}
            params={{ q, tipo, categoria, stock, orden }}
          />
        </div>
      </div>
    </div>
  );
}
