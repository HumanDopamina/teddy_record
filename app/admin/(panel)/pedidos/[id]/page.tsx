import { ArrowLeft, Mail, MapPin, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/admin/page-header";
import { PedidoEstadoForm } from "@/components/admin/pedido-estado-form";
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
  formatearFechaHora,
  formatearPrecio,
  numeroPedido,
} from "@/lib/admin/format";
import { TRANSICIONES_PEDIDO, type EstadoPedido } from "@/lib/admin/pedidos";
import { getPedido } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

export const instant = false;

export default async function PedidoDetallePage(
  props: PageProps<"/admin/pedidos/[id]">,
) {
  const [{ id }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ]);
  const pedidoId = Number(id);

  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    notFound();
  }

  const pedido = await getPedido(pedidoId);

  if (!pedido) {
    notFound();
  }

  const estadoActual = pedido.estado as EstadoPedido;
  const disponibles = TRANSICIONES_PEDIDO[estadoActual] ?? [];
  const actualizado = searchParams.actualizado === "1";

  return (
    <div className="max-w-5xl">
      <PageHeader
        title={`Pedido ${numeroPedido(pedido.id)}`}
        description={`Creado el ${formatearFechaHora(pedido.createdAt)}. Actualizado el ${formatearFechaHora(pedido.updatedAt)}.`}
        actions={
          <Link
            href="/admin/pedidos"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <ArrowLeft className="size-4" />
            Volver a pedidos
          </Link>
        }
      />

      {actualizado ? (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-600/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
          Estado actualizado correctamente.
        </div>
      ) : null}

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10">
        <EstadoPedidoBadge estado={pedido.estado} />
        <span className="text-sm text-muted-foreground">
          {pedido.items.length} artículo(s) ·{" "}
          {formatearPrecio(pedido.totalCentavos)}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="size-4" />
                Artículos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead>Cant.</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pedido.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {item.producto.imagenPrincipal ? (
                            <Image
                              src={item.producto.imagenPrincipal}
                              alt={item.nombreProducto}
                              width={40}
                              height={40}
                              className="size-10 rounded-lg object-cover ring-1 ring-foreground/10"
                            />
                          ) : null}
                          <div className="min-w-0">
                            <Link
                              href={`/admin/productos/${item.producto.id}`}
                              className="block max-w-[16rem] truncate font-medium hover:underline"
                            >
                              {item.nombreProducto}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              Producto #{item.producto.id}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatearPrecio(item.precioUnitarioCentavos)}
                      </TableCell>
                      <TableCell>{item.cantidad}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatearPrecio(item.subtotalCentavos)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <dl className="mt-4 space-y-1 border-t pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatearPrecio(pedido.subtotalCentavos)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Envío</dt>
                  <dd>
                    {pedido.envioCentavos === 0
                      ? "Gratis"
                      : formatearPrecio(pedido.envioCentavos)}
                  </dd>
                </div>
                <div className="flex justify-between border-t pt-1 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatearPrecio(pedido.totalCentavos)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {pedido.notas ? (
            <Card>
              <CardHeader>
                <CardTitle>Notas del cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line">{pedido.notas}</p>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="size-4" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="font-medium">{pedido.nombreCliente}</p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Mail className="size-3.5" />
                {pedido.email}
              </p>
              {pedido.telefono ? (
                <p className="text-muted-foreground">{pedido.telefono}</p>
              ) : null}
              <div className="flex items-start gap-2 border-t pt-3 text-muted-foreground">
                <MapPin className="mt-0.5 size-3.5 shrink-0" />
                <p>
                  {pedido.direccion}
                  <br />
                  {pedido.ciudad}, {pedido.codigoPostal}
                  <br />
                  {pedido.pais}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cambiar estado</CardTitle>
              <CardDescription>
                El stock se descuenta al pasar a pagado y se devuelve si se
                cancela antes de enviarse.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PedidoEstadoForm
                pedidoId={pedido.id}
                estadoActual={estadoActual}
                disponibles={disponibles}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email de confirmación</CardTitle>
              <CardDescription>
                En la v1 el email se simula imprimiéndolo en la consola del
                servidor cada vez que cambia el estado del pedido.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
