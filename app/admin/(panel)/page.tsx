import {
  AlertTriangle,
  CalendarDays,
  Package,
  Plus,
  ShoppingBag,
  Tags,
} from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { EstadoPedidoBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatearFecha,
  formatearPrecio,
  numeroPedido,
} from "@/lib/admin/format";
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
      label: "Pedidos pendientes",
      value: data.pedidosPendientes,
      detalle: "Esperando confirmación de pago",
      icon: ShoppingBag,
    },
    {
      label: "Pedidos de hoy",
      value: data.pedidosDelDia,
      detalle: "Creados desde las 00:00",
      icon: CalendarDays,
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
        description="Resumen rápido de la tienda: catálogo, pedidos y stock."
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

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tarjetas.map((tarjeta) => {
          const Icono = tarjeta.icon;

          return (
            <Card key={tarjeta.label}>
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

      <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <Card>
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

        <Card>
          <CardHeader>
            <CardTitle>Últimos pedidos</CardTitle>
            <CardDescription>
              Los 5 pedidos más recientes con su estado actual.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.ultimosPedidos.length === 0 ? (
              <EmptyState
                title="Todavía no hay pedidos"
                description="Cuando la tienda reciba un pedido aparecerá acá."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pedido</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.ultimosPedidos.map((pedido) => (
                    <TableRow key={pedido.id}>
                      <TableCell>
                        <Link
                          href={`/admin/pedidos/${pedido.id}`}
                          className="font-medium hover:underline"
                        >
                          {numeroPedido(pedido.id)}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {formatearFecha(pedido.createdAt)}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[10rem] truncate">
                        {pedido.nombreCliente}
                      </TableCell>
                      <TableCell>
                        {formatearPrecio(pedido.totalCentavos)}
                      </TableCell>
                      <TableCell>
                        <EstadoPedidoBadge estado={pedido.estado} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
