"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";

import type { ActionResult, FormState } from "@/lib/admin/action-result";
import { requireAdmin } from "@/lib/admin/auth";
import {
  archivosSubidos,
  listaSeparadaPorComas,
  texto,
} from "@/lib/admin/form-data";
import { slugUnicoProducto } from "@/lib/admin/slugs";
import {
  eliminarImagen,
  guardarImagen,
  UploadError,
} from "@/lib/admin/uploads";
import {
  erroresDeZod,
  ESTADOS_PRODUCTO,
  productoSchema,
  type EstadoProducto,
  type ProductoValidado,
} from "@/lib/admin/validation";

const PREFIJOS_SKU: Record<string, string> = {
  vinilo: "VIN",
  cd: "CD",
  merch: "MER",
  accesorio: "ACC",
};

function generarSku(tipo: string, id: number) {
  const prefijo = PREFIJOS_SKU[tipo] ?? "PRD";
  return `${prefijo}-${String(id).padStart(6, "0")}`;
}
import { prisma } from "@/lib/prisma";

type ProductoExistente = {
  id: number;
  imagenPrincipal: string;
  galeria: string | null;
  sku: string | null;
} | null;

function datosDesdeFormulario(formData: FormData) {
  return {
    nombre: texto(formData, "nombre"),
    slug: texto(formData, "slug"),
    tipo: texto(formData, "tipo"),
    precioCentavos: texto(formData, "precio"),
    precioAnteriorCentavos: texto(formData, "precioAnterior"),
    descripcionCorta: texto(formData, "descripcionCorta"),
    descripcionLarga: texto(formData, "descripcionLarga"),
    categoriaId: texto(formData, "categoriaId"),
    stock: texto(formData, "stock"),
    sku: texto(formData, "sku"),
    destacado: formData.get("destacado"),
    artista: texto(formData, "artista"),
    genero: texto(formData, "genero"),
    sello: texto(formData, "sello"),
    anio: texto(formData, "anio"),
    formato: texto(formData, "formato"),
    velocidad: texto(formData, "velocidad"),
    peso: texto(formData, "peso"),
    numeroDiscos: texto(formData, "numeroDiscos"),
    colorEdicion: texto(formData, "colorEdicion"),
    edicion: texto(formData, "edicion"),
    tracklist: texto(formData, "tracklist"),
    tipoMerch: texto(formData, "tipoMerch"),
    talla: texto(formData, "talla"),
    color: texto(formData, "color"),
    material: texto(formData, "material"),
    dimensiones: texto(formData, "dimensiones"),
    tipoAccesorio: texto(formData, "tipoAccesorio"),
    marca: texto(formData, "marca"),
    compatibilidad: texto(formData, "compatibilidad"),
  };
}

function validarPublicacion(producto: {
  imagenPrincipal: string;
  precioCentavos: number;
  stock: number;
  tipo: string;
  artista: string | null;
  formato: string | null;
  tipoMerch: string | null;
  tipoAccesorio: string | null;
}) {
  if (!producto.imagenPrincipal) {
    return "No se puede publicar sin imagen principal.";
  }

  if (producto.precioCentavos <= 0) {
    return "No se puede publicar sin un precio mayor a 0.";
  }

  if (producto.stock < 0) {
    return "No se puede publicar con stock negativo.";
  }

  if (producto.tipo === "vinilo" && (!producto.artista || !producto.formato)) {
    return "Un vinilo publicado necesita artista y formato.";
  }

  if (producto.tipo === "cd" && !producto.artista) {
    return "Un CD publicado necesita artista.";
  }

  if (producto.tipo === "merch" && !producto.tipoMerch) {
    return "El merch publicado necesita un tipo de merch.";
  }

  if (producto.tipo === "accesorio" && !producto.tipoAccesorio) {
    return "El accesorio publicado necesita un tipo de accesorio.";
  }

  return null;
}

async function resolverSlugYValidar(
  data: ProductoValidado,
  existente: ProductoExistente,
): Promise<{ slug: string } | { error: FormState }> {
  const slug = await slugUnicoProducto(
    data.slug || data.nombre,
    existente?.id,
  );

  const categoria = await prisma.categoria.findUnique({
    where: { id: data.categoriaId },
    select: { id: true },
  });

  if (!categoria) {
    return {
      error: {
        message: "La categoría seleccionada no existe.",
        errors: { categoriaId: ["Selecciona una categoría válida."] },
      },
    };
  }

  return { slug };
}

async function guardarProducto(
  data: ProductoValidado,
  formData: FormData,
  existente: ProductoExistente,
) {
  const principalNueva = archivosSubidos(
    formData,
    "imagenPrincipalFile",
  )[0];
  const imagenPrincipalActual = existente?.imagenPrincipal ?? "";

  if (data.estado === "publicado" && !principalNueva && !imagenPrincipalActual) {
    return {
      message: "Para publicar necesitas una imagen principal.",
      errors: { imagenPrincipal: ["Sube una imagen principal."] },
    } satisfies FormState;
  }

  const resuelto = await resolverSlugYValidar(data, existente);

  if ("error" in resuelto) {
    return resuelto.error;
  }

  const { slug } = resuelto;

  let imagenPrincipal = imagenPrincipalActual;
  const galeriaActual = listaSeparadaPorComas(existente?.galeria);
  const eliminar = new Set(
    formData
      .getAll("eliminarGaleria")
      .filter((value): value is string => typeof value === "string"),
  );
  const galeriaConservada = galeriaActual.filter(
    (imagen) => !eliminar.has(imagen),
  );

  try {
    if (principalNueva) {
      imagenPrincipal = await guardarImagen(principalNueva, slug);
    }

    const galeriaNueva: string[] = [];
    for (const archivo of archivosSubidos(formData, "galeriaFiles")) {
      galeriaNueva.push(await guardarImagen(archivo, slug));
    }

    const galeria = [...galeriaConservada, ...galeriaNueva];
    const precioAnterior =
      data.precioAnteriorCentavos !== null &&
      data.precioAnteriorCentavos > data.precioCentavos
        ? data.precioAnteriorCentavos
        : null;

    const payload = {
      nombre: data.nombre,
      slug,
      tipo: data.tipo,
      precioCentavos: data.precioCentavos,
      precioAnteriorCentavos: precioAnterior,
      descripcionCorta: data.descripcionCorta,
      descripcionLarga: data.descripcionLarga,
      imagenPrincipal,
      galeria: galeria.length > 0 ? galeria.join(",") : null,
      categoriaId: data.categoriaId,
      stock: data.stock,
      estado: data.estado,
      sku: data.sku,
      destacado: data.destacado && data.estado === "publicado",
      artista: data.artista,
      genero: data.genero,
      sello: data.sello,
      anio: data.anio,
      formato: data.formato,
      velocidad: data.velocidad,
      peso: data.peso,
      numeroDiscos: data.numeroDiscos,
      colorEdicion: data.colorEdicion,
      edicion: data.edicion,
      tracklist: data.tracklist,
      tipoMerch: data.tipoMerch,
      talla: data.talla,
      color: data.color,
      material: data.material,
      dimensiones: data.dimensiones,
      tipoAccesorio: data.tipoAccesorio,
      marca: data.marca,
      compatibilidad: data.compatibilidad,
    };

    const producto = await prisma.$transaction(async (tx) => {
      if (existente) {
        const skuFinal = data.sku ?? existente.sku;
        const actualizado = await tx.producto.update({
          where: { id: existente.id },
          data: { ...payload, sku: skuFinal },
        });

        // Si el producto aún no tenía SKU (productos antiguos), lo generamos.
        if (!skuFinal) {
          return tx.producto.update({
            where: { id: actualizado.id },
            data: { sku: generarSku(data.tipo, actualizado.id) },
          });
        }

        return actualizado;
      }

      const creado = await tx.producto.create({ data: payload });

      // Si no se indicó SKU, lo generamos por tipo + ID (ej. VIN-000123).
      if (!data.sku) {
        return tx.producto.update({
          where: { id: creado.id },
          data: { sku: generarSku(data.tipo, creado.id) },
        });
      }

      return creado;
    });

    for (const imagen of eliminar) {
      await eliminarImagen(imagen);
    }

    revalidatePath("/admin/productos");
    revalidatePath(`/admin/productos/${producto.id}`);
    revalidatePath("/admin");
    return { ok: true, id: producto.id } satisfies FormState & { id: number };
  } catch (error) {
    if (error instanceof UploadError) {
      return { message: error.message } satisfies FormState;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message: "El SKU ya está en uso por otro producto.",
        errors: { sku: ["Este SKU ya existe."] },
      } satisfies FormState;
    }

    throw error;
  }
}

export async function crearProducto(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  // El estado no se edita en el formulario: un producto nuevo nace como borrador.
  const parsed = productoSchema.safeParse({
    ...datosDesdeFormulario(formData),
    estado: "borrador",
  });

  if (!parsed.success) {
    return {
      message: "Revisa los campos marcados.",
      errors: erroresDeZod(parsed.error),
    };
  }

  const result = await guardarProducto(parsed.data, formData, null);

  if (!result.ok) {
    return result;
  }

  redirect("/admin/productos");
}

export async function actualizarProducto(
  id: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const existente = await prisma.producto.findUnique({
    where: { id },
    select: {
      id: true,
      imagenPrincipal: true,
      galeria: true,
      estado: true,
      sku: true,
    },
  });

  if (!existente) {
    return { message: "No se encontró el producto." };
  }

  // El estado se cambia con acciones (publicar/archivar), no desde el formulario.
  // Conservamos el estado actual para que las validaciones de publicación sigan aplicando.
  const parsed = productoSchema.safeParse({
    ...datosDesdeFormulario(formData),
    estado: existente.estado,
  });

  if (!parsed.success) {
    return {
      message: "Revisa los campos marcados.",
      errors: erroresDeZod(parsed.error),
    };
  }

  const result = await guardarProducto(parsed.data, formData, existente);

  if (!result.ok) {
    return result;
  }

  redirect("/admin/productos");
}

export async function cambiarEstadoProducto(
  id: number,
  estado: string,
): Promise<ActionResult> {
  await requireAdmin();

  if (!ESTADOS_PRODUCTO.includes(estado as EstadoProducto)) {
    return { ok: false, message: "Estado no válido." };
  }

  const producto = await prisma.producto.findUnique({ where: { id } });

  if (!producto) {
    return { ok: false, message: "No se encontró el producto." };
  }

  if (estado === "publicado") {
    const error = validarPublicacion(producto);

    if (error) {
      return { ok: false, message: error };
    }
  }

  await prisma.producto.update({
    where: { id },
    data: {
      estado,
      destacado: estado === "publicado" ? producto.destacado : false,
    },
  });

  revalidatePath("/admin/productos");
  revalidatePath(`/admin/productos/${id}`);
  revalidatePath("/admin");

  const mensajes: Record<string, string> = {
    publicado: "Producto publicado.",
    borrador: "Producto movido a borrador.",
    archivado: "Producto archivado.",
  };

  return { ok: true, message: mensajes[estado] };
}

export async function eliminarProducto(id: number): Promise<ActionResult> {
  await requireAdmin();

  const producto = await prisma.producto.findUnique({
    where: { id },
    include: { _count: { select: { items: true } } },
  });

  if (!producto) {
    return { ok: false, message: "No se encontró el producto." };
  }

  if (producto._count.items > 0) {
    await prisma.producto.update({
      where: { id },
      data: { estado: "archivado", destacado: false },
    });
    revalidatePath("/admin/productos");
    revalidatePath(`/admin/productos/${id}`);
    revalidatePath("/admin");
    return {
      ok: true,
      message:
        "El producto tiene ventas registradas: se archivó para conservar el historial.",
    };
  }

  await prisma.producto.delete({ where: { id } });

  for (const imagen of [
    producto.imagenPrincipal,
    ...listaSeparadaPorComas(producto.galeria),
  ]) {
    await eliminarImagen(imagen);
  }

  revalidatePath("/admin/productos");
  revalidatePath("/admin");
  return { ok: true, message: "Producto eliminado." };
}
