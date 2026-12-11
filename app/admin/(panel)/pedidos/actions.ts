"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionResult } from "@/lib/admin/action-result";
import { requireAdmin } from "@/lib/admin/auth";
import { formatearPrecio, numeroPedido } from "@/lib/admin/format";
import {
  esEstadoPedido,
  ETIQUETAS_ESTADO_PEDIDO,
  TRANSICIONES_PEDIDO,
  type EstadoPedido,
} from "@/lib/admin/pedidos";
import { prisma } from "@/lib/prisma";

class PedidoNoEncontradoError extends Error {}
class StockInsuficienteError extends Error {}

class TransicionInvalidaError extends Error {
  constructor(actual: EstadoPedido, siguiente: EstadoPedido) {
    super(
      `No se puede pasar de "${ETIQUETAS_ESTADO_PEDIDO[actual]}" a "${ETIQUETAS_ESTADO_PEDIDO[siguiente]}".`,
    );
  }
}

/**
 * Adaptador para usar `cambiarEstadoPedido` desde un formulario con
 * `useActionState`. El formulario funciona incluso sin JavaScript.
 */
export async function actualizarEstadoPedido(
  pedidoId: number,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const estado = formData.get("estado");

  const resultado = await cambiarEstadoPedido(
    pedidoId,
    typeof estado === "string" ? estado : "",
  );

  if (resultado.ok) {
    // Redirigir evita que Next.js re-renderice la página dentro de la misma
    // respuesta de la Server Action. Esa re-renderización consultaba SQLite
    // con el lock de la transacción todavía tomado y bloqueaba el proceso.
    redirect(`/admin/pedidos/${pedidoId}?actualizado=1`);
  }

  return resultado;
}

/**
 * Cambia el estado de un pedido aplicando las reglas de stock:
 * - pendiente -> pagado: descuenta el stock de cada artículo una sola vez.
 * - pagado -> cancelado: devuelve el stock reservado.
 * - El resto de transiciones no toca el stock.
 *
 * La lectura del estado y la escritura ocurren en la misma transacción para
 * evitar que dos solicitudes simultáneas descuenten el stock dos veces.
 */
export async function cambiarEstadoPedido(
  id: number,
  nuevoEstado: string,
): Promise<ActionResult> {
  await requireAdmin();

  if (!esEstadoPedido(nuevoEstado)) {
    return { ok: false, message: "Estado no válido." };
  }

  try {
    const resumen = await prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.findUnique({
        where: { id },
        include: {
          items: {
            include: {
              producto: { select: { id: true, nombre: true } },
            },
          },
        },
      });

      if (!pedido) {
        throw new PedidoNoEncontradoError("No se encontró el pedido.");
      }

      const actual = pedido.estado as EstadoPedido;

      if (
        !esEstadoPedido(actual) ||
        !TRANSICIONES_PEDIDO[actual]?.includes(nuevoEstado)
      ) {
        throw new TransicionInvalidaError(actual, nuevoEstado);
      }

      if (nuevoEstado === "pagado") {
        for (const item of pedido.items) {
          const descontado = await tx.producto.updateMany({
            where: {
              id: item.productoId,
              stock: { gte: item.cantidad },
            },
            data: { stock: { decrement: item.cantidad } },
          });

          if (descontado.count === 0) {
            throw new StockInsuficienteError(
              `Stock insuficiente para "${item.producto.nombre}". Repón el stock o cancela el pedido.`,
            );
          }
        }
      }

      if (actual === "pagado" && nuevoEstado === "cancelado") {
        for (const item of pedido.items) {
          await tx.producto.update({
            where: { id: item.productoId },
            data: { stock: { increment: item.cantidad } },
          });
        }
      }

      await tx.pedido.update({
        where: { id },
        data: { estado: nuevoEstado },
      });

      return {
        nombreCliente: pedido.nombreCliente,
        email: pedido.email,
        totalCentavos: pedido.totalCentavos,
      };
    });

    // Email simulado de la v1: queda registrado en la consola del servidor.
    console.log(
      `[email simulado] Pedido ${numeroPedido(id)} · ${ETIQUETAS_ESTADO_PEDIDO[nuevoEstado]} · ${resumen.nombreCliente} <${resumen.email}> · ${formatearPrecio(resumen.totalCentavos)}`,
    );

    revalidatePath("/admin/pedidos");
    revalidatePath(`/admin/pedidos/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/productos");

    return {
      ok: true,
      message: `Pedido marcado como ${ETIQUETAS_ESTADO_PEDIDO[nuevoEstado].toLowerCase()}.`,
    };
  } catch (error) {
    if (
      error instanceof PedidoNoEncontradoError ||
      error instanceof TransicionInvalidaError ||
      error instanceof StockInsuficienteError
    ) {
      return { ok: false, message: error.message };
    }

    throw error;
  }
}
