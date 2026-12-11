import { ActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { cambiarEstadoProducto } from "@/app/admin/(panel)/productos/actions";
import { cn } from "@/lib/utils";

const PASOS = [
  { value: "borrador", label: "Borrador" },
  { value: "publicado", label: "Publicado" },
  { value: "archivado", label: "Archivado" },
] as const;

export function ProductoEstadoBar({
  productoId,
  estado,
  stock,
}: {
  productoId: number;
  estado: string;
  stock: number;
}) {
  const indiceActual = PASOS.findIndex((paso) => paso.value === estado);

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {estado !== "publicado" ? (
          <ActionButton
            action={cambiarEstadoProducto.bind(null, productoId, "publicado")}
            label="Publicar"
            variant="default"
            size="sm"
          />
        ) : (
          <ActionButton
            action={cambiarEstadoProducto.bind(null, productoId, "borrador")}
            label="Mover a borrador"
            variant="outline"
            size="sm"
          />
        )}

        {estado !== "archivado" ? (
          <ActionButton
            action={cambiarEstadoProducto.bind(null, productoId, "archivado")}
            label="Archivar"
            variant="ghost"
            size="sm"
            confirmTitle="¿Archivar este producto?"
            confirmDescription="Dejará de mostrarse en la tienda, pero conservará su historial de pedidos."
            confirmLabel="Archivar"
          />
        ) : (
          <ActionButton
            action={cambiarEstadoProducto.bind(null, productoId, "borrador")}
            label="Restaurar a borrador"
            variant="outline"
            size="sm"
          />
        )}

        {stock === 0 && estado === "publicado" ? (
          <Badge
            variant="outline"
            className="border-transparent bg-destructive/10 text-destructive"
          >
            Agotado
          </Badge>
        ) : null}
      </div>

      <nav aria-label="Estado del producto" className="flex items-center">
        <ol className="flex flex-wrap items-center gap-1 text-sm">
          {PASOS.map((paso, index) => {
            const actual = paso.value === estado;
            const pasado = indiceActual !== -1 && index < indiceActual;

            return (
              <li key={paso.value} className="flex items-center gap-1">
                {index > 0 ? (
                  <span className="px-1 text-muted-foreground/60" aria-hidden="true">
                    ›
                  </span>
                ) : null}
                <span
                  aria-current={actual ? "step" : undefined}
                  className={cn(
                    "rounded-md px-2 py-1 font-medium",
                    actual && "bg-foreground text-background",
                    pasado && "text-muted-foreground",
                    !actual && !pasado && "text-muted-foreground/70",
                  )}
                >
                  {paso.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
