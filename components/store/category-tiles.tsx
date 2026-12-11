import Link from "next/link";

const TILES = [
  {
    tipo: "vinilo",
    titulo: "Vinilos",
    descripcion: "Ediciones para escuchar y coleccionar.",
    mark: "LP",
  },
  {
    tipo: "cd",
    titulo: "CDs",
    descripcion: "Clásicos y novedades en formato compacto.",
    mark: "CD",
  },
  {
    tipo: "merch",
    titulo: "Merch",
    descripcion: "Camisetas y piezas de tus artistas.",
    mark: "Tee",
  },
  {
    tipo: "accesorio",
    titulo: "Accesorios",
    descripcion: "Todo para cuidar tu colección.",
    mark: "+",
  },
];

export function CategoryTiles() {
  return (
    <section className="border-b-2 border-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-8 flex items-end gap-4">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Compra por categoría</h2>
          <span className="font-marker text-lg text-muted-foreground">pick one</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TILES.map((tile, i) => (
            <Link
              key={tile.tipo}
              href={`/catalogo?tipo=${tile.tipo}`}
              className="group relative flex min-h-44 flex-col justify-between border-2 border-foreground bg-card p-5 shadow-[4px_4px_0_0_var(--foreground)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              <span className="absolute right-4 top-4 font-marker text-3xl text-accent [-webkit-text-stroke:1px_var(--foreground)]">
                {tile.mark}
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  0{i + 1} / categoría
                </p>
                <h3 className="mt-3 text-3xl font-bold tracking-tight">{tile.titulo}</h3>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">{tile.descripcion}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
