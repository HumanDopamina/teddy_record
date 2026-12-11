import { Eye } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { PedidoFiltros } from "@/components/admin/pedido-filtros";
import { EstadoPedidoBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatearFechaHora,
  formatearPrecio,
  numeroPedido,
} from "@/lib/admin/format";
import { getPedidos, PRODUCTOS_POR_PAGINA } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

export const instant = false;

function primerValor(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PedidosPage(props: PageProps<"/admin/pedidos">) {
  const searchParams = await props.searchParams;

  const q = primerValor(searchParams.q)?.trim() || undefined;
  const estado = primerValor(searchParams.estado);
  const page = Number(primerValor(searchParams.page)) || 1;

  const { pedidos, total, page: paginaActual } = await getPedidos({
    q,
    estado: estado && estado !== "todos" ? estado : undefined,
    page,
  });

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Revisa el detalle, actualiza el estado y controla el stock de cada pedido."
      />

      <PedidoFiltros valores={{ q, estado }} />

      {pedidos.length === 0 ? (
        <EmptyState
          title="No hay pedidos que coincidan"
          description="Cuando la tienda reciba un pedido aparecerá en este listado."
        />
      ) : (
        <>
          <div className="rounded-xl bg-card ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pedido</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Artículos</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pedidos.map((pedido) => (
                  <TableRow key={pedido.id}>
                    <TableCell className="font-medium">
                      {numeroPedido(pedido.id)}
                    </TableCell>
                    <TableCell>
                      <p className="max-w-[14rem] truncate font-medium">
                        {pedido.nombreCliente}
                      </p>
                      <p className="max-w-[14rem] truncate text-xs text-muted-foreground">
                        {pedido.email}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatearFechaHora(pedido.createdAt)}
                    </TableCell>
                    <TableCell>{pedido._count.items}</TableCell>
                    <TableCell className="font-medium">
                      {formatearPrecio(pedido.totalCentavos)}
                    </TableCell>
                    <TableCell>
                      <EstadoPedidoBadge estado={pedido.estado} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <Link
                          href={`/admin/pedidos/${pedido.id}`}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                          )}
                        >
                          <Eye className="size-4" />
                          Ver detalle
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination
            basePath="/admin/pedidos"
            page={paginaActual}
            total={total}
            perPage={PRODUCTOS_POR_PAGINA}
            params={{ q, estado }}
          />
        </>
      )}
    </>
  );
}
