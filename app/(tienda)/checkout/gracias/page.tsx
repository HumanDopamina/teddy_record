import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatearPrecio, numeroPedido } from "@/lib/admin/format";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function GraciasPage(
  props: PageProps<"/checkout/gracias">,
) {
  const searchParams = await props.searchParams;
  const rawId = Array.isArray(searchParams.id) ? searchParams.id[0] : searchParams.id;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) notFound();

  await io();

  const pedido = await prisma.pedido.findUnique({
    where: { id },
    include: { items: { orderBy: { id: "asc" } } },
  });

  if (!pedido) notFound();

  const resumen = pedido.items
    .map((i) => `- ${i.cantidad}x ${i.nombreProducto} (${formatearPrecio(i.subtotalCentavos)})`)
    .join("\n");
  const mensaje = encodeURIComponent(
    `Hola! Hice el pedido ${numeroPedido(pedido.id)} en Teddy Record.\n\n${resumen}\n\nTotal: ${formatearPrecio(pedido.totalCentavos)}\nNombre: ${pedido.nombreCliente}`,
  );
  const whatsappHref = `https://wa.me/?text=${mensaje}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="panel p-6 sm:p-8">
        <p className="font-marker text-2xl text-accent">¡pedido recibido!</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Gracias, {pedido.nombreCliente.split(" ")[0] || "!"}
        </h1>
        <p className="mt-4 text-muted-foreground">
          Tu pedido <span className="font-bold text-foreground">{numeroPedido(pedido.id)}</span> quedó registrado como{" "}
          <span className="font-bold text-foreground">pendiente</span>. Como este es un proyecto personal, el pago y la
          entrega se coordinan aparte.
        </p>

        <div className="mt-6 border-2 border-foreground bg-background">
          <div className="border-b-2 border-foreground px-4 py-3">
            <h2 className="text-lg font-bold">Resumen</h2>
          </div>
          <ul className="divide-y divide-foreground/10 px-4">
            {pedido.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span>
                  <span className="font-bold">{item.cantidad}×</span> {item.nombreProducto}
                </span>
                <span className="font-medium">{formatearPrecio(item.subtotalCentavos)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-4 border-t-2 border-foreground px-4 py-3 font-bold">
            <span>Total</span>
            <span>{formatearPrecio(pedido.totalCentavos)}</span>
          </div>
        </div>

        <div className="mt-4 rounded-none border-2 border-foreground/20 bg-secondary/40 p-4 text-sm">
          <p><span className="font-bold">Email:</span> {pedido.email}</p>
          {pedido.telefono ? <p><span className="font-bold">Teléfono:</span> {pedido.telefono}</p> : null}
          <p><span className="font-bold">Entrega:</span> {pedido.direccion}, {pedido.ciudad}</p>
          {pedido.notas ? <p><span className="font-bold">Notas:</span> {pedido.notas}</p> : null}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-spray">
            Enviar por WhatsApp
          </a>
          <Link href="/catalogo" className="btn-outline-raw">
            Seguir viendo
          </Link>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          * El botón de WhatsApp abre un mensaje prearmado (sin número fijo).
        </p>
      </div>
    </div>
  );
}
