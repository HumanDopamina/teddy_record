import { AlertTriangle, Package, Plus, Tags } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardData } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

export const instant = false;

export default async function DashboardPage() {
  const data = await getDashboardData();

  const tarjetas = [
    {
      label: "Productos",
      value: data.totalProductos,
      detalle: `${data.publicados} publicados · ${data.borradores} borradores · ${data.archivados} archivados`,
      icon: Package,
    },
    {
      label: "Publicados",
      value: data.publicados,
      detalle: "Visibles en la tienda",
      icon: Tags,
    },
    {
      label: "Stock bajo",
      value: data.stockBajo.length,
      detalle: "Productos publicados con 5 unidades o menos",
      icon: AlertTriangle,
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Resumen rápido del catálogo de Teddy Record."
        actions={
          <>
            <Link
              href="/admin/productos/nuevo"
              className={cn(buttonVariants())}
            >
              <Plus className="size-4" />
              Nuevo producto
            </Link>
            <Link
              href="/admin/categorias/nuevo"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <Tags className="size-4" />
              Nueva categoría
            </Link>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tarjetas.map((tarjeta) => {
          const Icono = tarjeta.icon;

          return (
            <Card key={tarjeta.label} className="border-foreground/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Icono className="size-4" />
                  {tarjeta.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">{tarjeta.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tarjeta.detalle}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-foreground/10">
        <CardHeader>
          <CardTitle>Productos con stock bajo</CardTitle>
          <CardDescription>
            Publicados con 5 unidades o menos. Reabastece o despublica antes
            de que se agoten.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.stockBajo.length === 0 ? (
            <EmptyState
              title="Todo el stock está bien"
              description="No hay productos publicados con 5 unidades o menos."
            />
          ) : (
            <ul className="divide-y">
              {data.stockBajo.map((producto) => (
                <li
                  key={producto.id}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <Link
                    href={`/admin/productos/${producto.id}`}
                    className="min-w-0 truncate text-sm font-medium hover:underline"
                  >
                    {producto.nombre}
                  </Link>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                      producto.stock === 0
                        ? "bg-destructive/10 text-destructive"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                    )}
                  >
                    {producto.stock === 0
                      ? "Agotado"
                      : `${producto.stock} unidades`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
