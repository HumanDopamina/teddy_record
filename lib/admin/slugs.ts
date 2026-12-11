import "server-only";

import { prisma } from "@/lib/prisma";
import { slugify } from "./slug";

async function resolverSlug(
  base: string,
  buscar: (slug: string) => Promise<{ id: number } | null>,
  idActual?: number,
) {
  const inicial = slugify(base) || "item";
  let candidato = inicial;
  let sufijo = 2;

  while (true) {
    const existente = await buscar(candidato);

    if (!existente || existente.id === idActual) {
      return candidato;
    }

    candidato = `${inicial}-${sufijo}`;
    sufijo += 1;
  }
}

export async function slugUnicoCategoria(
  base: string,
  idActual?: number,
) {
  return resolverSlug(
    base,
    (slug) => prisma.categoria.findUnique({ where: { slug } }),
    idActual,
  );
}

export async function slugUnicoProducto(base: string, idActual?: number) {
  return resolverSlug(
    base,
    (slug) => prisma.producto.findUnique({ where: { slug } }),
    idActual,
  );
}
