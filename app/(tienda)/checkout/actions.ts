"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { FormState } from "@/lib/admin/action-result";
import { prisma } from "@/lib/prisma";

export type CheckoutState = FormState & { orderId?: number };

const ItemSchema = z.object({
  id: z.number().int().positive(),
  cantidad: z.number().int().positive(),
});

const CheckoutSchema = z.object({
  nombreCliente: z.string().trim().min(2, "Ingresá tu nombre.").max(120),
  email: z.string().trim().email("Ingresá un email válido.").max(200),
  telefono: z.string().trim().max(40).optional().default(""),
  direccion: z.string().trim().min(4, "Ingresá una dirección o 'Retiro'.").max(200),
  ciudad: z.string().trim().min(2, "Ingresá tu ciudad.").max(120),
  codigoPostal: z.string().trim().max(20).optional().default("-"),
  pais: z.string().trim().min(2).max(80).optional().default("Argentina"),
  notas: z.string().trim().max(500).optional().default(""),
  items: z.array(ItemSchema).min(1, "Tu carrito está vacío."),
});

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

export async function crearPedido(
  _prevState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  let rawItems: unknown = [];
  try {
    rawItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { ok: false, message: "No se pudo leer el carrito. Intentá de nuevo." };
  }

  const parsed = CheckoutSchema.safeParse({
    nombreCliente: formData.get("nombreCliente"),
    email: formData.get("email"),
    telefono: formData.get("telefono") || "",
    direccion: formData.get("direccion"),
    ciudad: formData.get("ciudad"),
    codigoPostal: formData.get("codigoPostal") || "-",
    pais: formData.get("pais") || "Argentina",
    notas: formData.get("notas") || "",
    items: rawItems,
  });

  if (!parsed.success) {
    return { ok: false, message: "Revisá los datos del formulario.", errors: fieldErrors(parsed.error) };
  }

  const data = parsed.data;

  // Consolidar cantidades por producto (por si viene duplicado)
  const cantidades = new Map<number, number>();
  for (const item of data.items) {
    cantidades.set(item.id, (cantidades.get(item.id) ?? 0) + item.cantidad);
  }
  const ids = [...cantidades.keys()];

  const productos = await prisma.producto.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      nombre: true,
      slug: true,
      tipo: true,
      precioCentavos: true,
      imagenPrincipal: true,
      stock: true,
      estado: true,
    },
  });

  const porId = new Map(productos.map((p) => [p.id, p]));

  for (const [id, cantidad] of cantidades) {
    const producto = porId.get(id);
    if (!producto || producto.estado !== "publicado") {
      return { ok: false, message: "Uno de los productos ya no está disponible. Actualizá tu carrito." };
    }
    if (producto.stock < cantidad) {
      return {
        ok: false,
        message: `Stock insuficiente para "${producto.nombre}" (disponibles: ${producto.stock}).`,
      };
    }
  }

  const itemsData = ids.map((id) => {
    const producto = porId.get(id)!;
    const cantidad = cantidades.get(id)!;
    return {
      productoId: producto.id,
      nombreProducto: producto.nombre,
      precioUnitarioCentavos: producto.precioCentavos,
      cantidad,
      subtotalCentavos: producto.precioCentavos * cantidad,
    };
  });

  const subtotalCentavos = itemsData.reduce((s, i) => s + i.subtotalCentavos, 0);
  const envioCentavos = 0;
  const totalCentavos = subtotalCentavos + envioCentavos;

  let pedidoId: number;
  try {
    const pedido = await prisma.$transaction(async (tx) => {
      // Re-chequeo de stock dentro de la transacción
      for (const item of itemsData) {
        const ok = await tx.producto.findFirst({
          where: { id: item.productoId, estado: "publicado", stock: { gte: item.cantidad } },
          select: { id: true },
        });
        if (!ok) {
          throw new Error(`STOCK:${item.nombreProducto}`);
        }
      }

      return tx.pedido.create({
        data: {
          nombreCliente: data.nombreCliente,
          email: data.email,
          telefono: data.telefono || null,
          direccion: data.direccion,
          ciudad: data.ciudad,
          codigoPostal: data.codigoPostal || "-",
          pais: data.pais || "Argentina",
          subtotalCentavos,
          envioCentavos,
          totalCentavos,
          estado: "pendiente",
          notas: data.notas || null,
          items: { create: itemsData },
        },
        select: { id: true },
      });
    });
    pedidoId = pedido.id;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("STOCK:")) {
      const nombre = error.message.slice("STOCK:".length);
      return { ok: false, message: `Stock insuficiente para "${nombre}". Actualizá tu carrito.` };
    }
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pedidos");

  return { ok: true, orderId: pedidoId };
}
