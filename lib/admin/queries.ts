import "server-only";

import { io } from "next/cache";

import { prisma } from "@/lib/prisma";

export type FiltrosProductos = {
  q?: string;
  tipo?: string;
  categoriaId?: string;
  estado?: string;
  page?: number;
};

export const PRODUCTOS_POR_PAGINA = 20;

export async function getDashboardData() {
  await io();

  const [totalProductos, publicados, borradores, archivados, stockBajo] =
    await Promise.all([
      prisma.producto.count(),
      prisma.producto.count({ where: { estado: "publicado" } }),
      prisma.producto.count({ where: { estado: "borrador" } }),
      prisma.producto.count({ where: { estado: "archivado" } }),
      prisma.producto.findMany({
        where: { estado: "publicado", stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        take: 5,
        select: { id: true, nombre: true, stock: true },
      }),
    ]);

  return {
    totalProductos,
    publicados,
    borradores,
    archivados,
    stockBajo,
  };
}

export async function getCategorias() {
  await io();

  return prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
    include: {
      _count: {
        select: { productos: true },
      },
    },
  });
}

export async function getCategoriasOpciones() {
  await io();

  return prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true },
  });
}

export async function getCategoria(id: number) {
  await io();

  return prisma.categoria.findUnique({ where: { id } });
}

export async function getProductos(filtros: FiltrosProductos) {
  await io();

  const page = Math.max(1, filtros.page ?? 1);
  const where = {
    ...(filtros.q
      ? {
          OR: [
            { nombre: { contains: filtros.q } },
            { artista: { contains: filtros.q } },
            { sku: { contains: filtros.q } },
          ],
        }
      : {}),
    ...(filtros.tipo ? { tipo: filtros.tipo } : {}),
    ...(filtros.estado ? { estado: filtros.estado } : {}),
    ...(filtros.categoriaId
      ? { categoriaId: Number(filtros.categoriaId) }
      : {}),
  };

  const [productos, total] = await Promise.all([
    prisma.producto.findMany({
      where,
      include: { categoria: true },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PRODUCTOS_POR_PAGINA,
      take: PRODUCTOS_POR_PAGINA,
    }),
    prisma.producto.count({ where }),
  ]);

  return { productos, total, page };
}

export async function getProducto(id: number) {
  await io();

  return prisma.producto.findUnique({
    where: { id },
    include: { categoria: true },
  });
}

export async function getProductosConPedidos(id: number) {
  await io();

  return prisma.pedidoItem.count({ where: { productoId: id } });
}
