"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";

import type { ActionResult, FormState } from "@/lib/admin/action-result";
import { requireAdmin } from "@/lib/admin/auth";
import { texto } from "@/lib/admin/form-data";
import { slugUnicoCategoria } from "@/lib/admin/slugs";
import {
  categoriaSchema,
  erroresDeZod,
} from "@/lib/admin/validation";
import { prisma } from "@/lib/prisma";

function datosDesdeFormulario(formData: FormData) {
  return {
    nombre: texto(formData, "nombre"),
    slug: texto(formData, "slug"),
    descripcion: texto(formData, "descripcion"),
  };
}

function esSlugDuplicado(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

export async function crearCategoria(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = categoriaSchema.safeParse(datosDesdeFormulario(formData));

  if (!parsed.success) {
    return {
      message: "Revisa los campos marcados.",
      errors: erroresDeZod(parsed.error),
    };
  }

  const slug = await slugUnicoCategoria(
    parsed.data.slug || parsed.data.nombre,
  );

  try {
    await prisma.categoria.create({
      data: {
        nombre: parsed.data.nombre,
        slug,
        descripcion: parsed.data.descripcion || null,
      },
    });
  } catch (error) {
    if (esSlugDuplicado(error)) {
      return { message: "Ya existe una categoría con ese slug." };
    }

    throw error;
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/admin");
  redirect("/admin/categorias");
}

export async function actualizarCategoria(
  id: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = categoriaSchema.safeParse(datosDesdeFormulario(formData));

  if (!parsed.success) {
    return {
      message: "Revisa los campos marcados.",
      errors: erroresDeZod(parsed.error),
    };
  }

  const slug = await slugUnicoCategoria(
    parsed.data.slug || parsed.data.nombre,
    id,
  );

  try {
    await prisma.categoria.update({
      where: { id },
      data: {
        nombre: parsed.data.nombre,
        slug,
        descripcion: parsed.data.descripcion || null,
      },
    });
  } catch (error) {
    if (esSlugDuplicado(error)) {
      return { message: "Ya existe una categoría con ese slug." };
    }

    throw error;
  }

  revalidatePath("/admin/categorias");
  revalidatePath(`/admin/categorias/${id}`);
  revalidatePath("/admin");
  redirect("/admin/categorias");
}

export async function eliminarCategoria(id: number): Promise<ActionResult> {
  await requireAdmin();

  const productos = await prisma.producto.count({
    where: { categoriaId: id },
  });

  if (productos > 0) {
    return {
      ok: false,
      message: `No se puede eliminar: la categoría tiene ${productos} producto(s).`,
    };
  }

  try {
    await prisma.categoria.delete({ where: { id } });
  } catch {
    return { ok: false, message: "No se encontró la categoría." };
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/admin");
  return { ok: true, message: "Categoría eliminada." };
}
