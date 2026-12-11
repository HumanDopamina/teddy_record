import { formatearPrecio } from "@/lib/admin/format";

type Producto = {
  nombre: string;
  tipo: string;
  precioCentavos: number;
  precioAnteriorCentavos: number | null;
  descripcionCorta: string;
  artista: string | null;
  stock: number;
  categoria: { nombre: string };
};

const TIPO_LABEL: Record<string, string> = {
  vinilo: "Vinilo",
  cd: "CD",
  merch: "Merch",
  accesorio: "Accesorio",
};

export function ProductInfo({ producto }: { producto: Producto }) {
  const agotado = producto.stock === 0;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {TIPO_LABEL[producto.tipo] ?? producto.tipo} · {producto.categoria.nombre}
        </p>
        {producto.artista ? (
          <p className="font-marker text-xl text-muted-foreground">{producto.artista}</p>
        ) : null}
        <h1 className="text-4xl font-bold leading-[0.95] tracking-tight sm:text-5xl">{producto.nombre}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <p className="border-2 border-foreground bg-accent px-3 py-1 text-2xl font-bold text-accent-foreground">
          {formatearPrecio(producto.precioCentavos)}
        </p>
        {producto.precioAnteriorCentavos ? (
          <p className="text-lg text-muted-foreground line-through">
            {formatearPrecio(producto.precioAnteriorCentavos)}
          </p>
        ) : null}
      </div>

      <p className="text-sm font-bold uppercase tracking-wide">
        {agotado ? (
          <span className="text-destructive">● Agotado</span>
        ) : (
          <span className="text-foreground">
            ● En stock <span className="font-normal normal-case tracking-normal text-muted-foreground">({producto.stock} disponibles)</span>
          </span>
        )}
      </p>

      <p className="max-w-prose text-base leading-7 text-muted-foreground">{producto.descripcionCorta}</p>

      <div className="space-y-4 border-t-2 border-foreground pt-6">
        <div className="flex items-center gap-3">
          <label htmlFor="cantidad" className="text-sm font-bold uppercase tracking-wide">
            Cantidad
          </label>
          <input
            id="cantidad"
            name="cantidad"
            type="number"
            min={1}
            max={Math.max(1, producto.stock)}
            defaultValue={1}
            disabled={agotado}
            className="w-20 border-2 border-foreground bg-background px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <button
          type="button"
          disabled={agotado}
          className="btn-spray w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          {agotado ? "Agotado" : "Agregar al carrito"}
        </button>
        <p className="font-marker text-sm text-muted-foreground">
          * carrito en modo maqueta (por ahora)
        </p>
      </div>
    </div>
  );
}
