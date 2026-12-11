import { prisma } from "@/lib/prisma";

export const PRODUCTOS_POR_PAGINA = 12;

export type FiltrosCatalogo = {
  q?: string;
  tipo?: string;
  categoria?: string;
  stock?: "disponible" | "agotado";
  orden?: "recientes" | "precio-asc" | "precio-desc" | "nombre";
  page?: number;
};

const productoPublicoSelect = {
  id: true,
  nombre: true,
  slug: true,
  tipo: true,
  precioCentavos: true,
  precioAnteriorCentavos: true,
  imagenPrincipal: true,
  artista: true,
  stock: true,
  destacado: true,
  categoria: {
    select: { nombre: true, slug: true },
  },
} as const;

export async function getCategoriasStore() {
  return prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true, slug: true },
  });
}

export async function getProductosDestacados(limit = 4) {
  return prisma.producto.findMany({
    where: { estado: "publicado", destacado: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: productoPublicoSelect,
  });
}

export async function getProductosNovedades(limit = 4) {
  return prisma.producto.findMany({
    where: { estado: "publicado" },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: productoPublicoSelect,
  });
}

export async function getProductoPorSlug(slug: string) {
  return prisma.producto.findUnique({
    where: { slug },
    include: {
      categoria: { select: { nombre: true, slug: true } },
    },
  });
}

export async function getProductosRelacionados(options: {
  productoId: number;
  categoriaId: number;
  tipo: string;
  limit?: number;
}) {
  const { productoId, categoriaId, tipo, limit = 4 } = options;

  return prisma.producto.findMany({
    where: {
      estado: "publicado",
      id: { not: productoId },
      OR: [{ categoriaId }, { tipo }],
    },
    orderBy: [{ destacado: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: productoPublicoSelect,
  });
}

export async function getCatalogo(filtros: FiltrosCatalogo) {
  const page = Math.max(1, filtros.page ?? 1);

  const where = {
    estado: "publicado",
    ...(filtros.q
      ? {
          OR: [
            { nombre: { contains: filtros.q } },
            { artista: { contains: filtros.q } },
            { descripcionCorta: { contains: filtros.q } },
          ],
        }
      : {}),
    ...(filtros.tipo ? { tipo: filtros.tipo } : {}),
    ...(filtros.categoria ? { categoria: { slug: filtros.categoria } } : {}),
    ...(filtros.stock === "disponible" ? { stock: { gt: 0 } } : {}),
    ...(filtros.stock === "agotado" ? { stock: { equals: 0 } } : {}),
  };

  const orderBy = (() => {
    switch (filtros.orden) {
      case "precio-asc":
        return { precioCentavos: "asc" as const };
      case "precio-desc":
        return { precioCentavos: "desc" as const };
      case "nombre":
        return { nombre: "asc" as const };
      case "recientes":
      default:
        return { createdAt: "desc" as const };
    }
  })();

  const [productos, total] = await Promise.all([
    prisma.producto.findMany({
      where,
      orderBy,
      skip: (page - 1) * PRODUCTOS_POR_PAGINA,
      take: PRODUCTOS_POR_PAGINA,
      select: productoPublicoSelect,
    }),
    prisma.producto.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PRODUCTOS_POR_PAGINA));

  return {
    productos,
    total,
    page: Math.min(page, totalPages),
    totalPages,
  };
}
