import Link from "next/link";

type Categoria = { nombre: string; slug: string };

const TIPOS = [
  { value: "vinilo", label: "Vinilos" },
  { value: "cd", label: "CDs" },
  { value: "merch", label: "Merch" },
  { value: "accesorio", label: "Accesorios" },
];

export function CatalogFilters({
  categorias,
  valores,
}: {
  categorias: Categoria[];
  valores: {
    q?: string;
    tipo?: string;
    categoria?: string;
    stock?: string;
    orden?: string;
  };
}) {
  return (
    <aside className="h-fit border-2 border-foreground bg-card p-4 shadow-[4px_4px_0_0_var(--foreground)]">
      <div className="mb-4 flex items-center justify-between border-b-2 border-foreground pb-3">
        <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Filtros</h2>
        <Link href="/catalogo" className="text-xs font-bold uppercase underline decoration-accent decoration-2 underline-offset-4">
          Limpiar
        </Link>
      </div>

      <form action="/catalogo" className="space-y-5">
        {valores.orden ? <input type="hidden" name="orden" value={valores.orden} /> : null}

        <div className="space-y-2">
          <label htmlFor="q" className="text-sm font-bold uppercase tracking-wide">
            Buscar
          </label>
          <input
            id="q"
            name="q"
            defaultValue={valores.q ?? ""}
            placeholder="Artista, álbum..."
            className="w-full border-2 border-foreground bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-bold uppercase tracking-wide">Tipo</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="tipo" value="" defaultChecked={!valores.tipo} className="accent-[oklch(0.2_0.01_70)]" />
            Todos
          </label>
          {TIPOS.map((tipo) => (
            <label key={tipo.value} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="tipo"
                value={tipo.value}
                defaultChecked={valores.tipo === tipo.value}
                className="accent-[oklch(0.2_0.01_70)]"
              />
              {tipo.label}
            </label>
          ))}
        </fieldset>

        <div className="space-y-2">
          <label htmlFor="categoria" className="text-sm font-bold uppercase tracking-wide">
            Categoría
          </label>
          <select
            id="categoria"
            name="categoria"
            defaultValue={valores.categoria ?? ""}
            className="w-full border-2 border-foreground bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">Todas</option>
            {categorias.map((categoria) => (
              <option key={categoria.slug} value={categoria.slug}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-bold uppercase tracking-wide">Disponibilidad</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="stock" value="" defaultChecked={!valores.stock} className="accent-[oklch(0.2_0.01_70)]" />
            Todos
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="stock"
              value="disponible"
              defaultChecked={valores.stock === "disponible"}
              className="accent-[oklch(0.2_0.01_70)]"
            />
            En stock
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="stock"
              value="agotado"
              defaultChecked={valores.stock === "agotado"}
              className="accent-[oklch(0.2_0.01_70)]"
            />
            Agotado
          </label>
        </fieldset>

        <button type="submit" className="btn-spray w-full">
          Aplicar filtros
        </button>
      </form>
    </aside>
  );
}
