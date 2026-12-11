import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ESTILOS_PRODUCTO: Record<string, string> = {
  publicado:
    "border-transparent bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  borrador:
    "border-transparent bg-amber-500/15 text-amber-700 dark:text-amber-400",
  archivado:
    "border-transparent bg-muted text-muted-foreground",
  agotado:
    "border-transparent bg-destructive/10 text-destructive",
};

const ETIQUETAS_PRODUCTO: Record<string, string> = {
  publicado: "Publicado",
  borrador: "Borrador",
  archivado: "Archivado",
  agotado: "Agotado",
};

export function EstadoProductoBadge({
  estado,
  stock,
}: {
  estado: string;
  stock?: number;
}) {
  const clave = stock === 0 && estado === "publicado" ? "agotado" : estado;

  return (
    <Badge
      variant="outline"
      className={cn(ESTILOS_PRODUCTO[clave] ?? ESTILOS_PRODUCTO.borrador)}
    >
      {ETIQUETAS_PRODUCTO[clave] ?? clave}
    </Badge>
  );
}
