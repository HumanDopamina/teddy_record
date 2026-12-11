import { z } from "zod";

export const TIPOS_PRODUCTO = [
  "vinilo",
  "cd",
  "merch",
  "accesorio",
] as const;

export type TipoProducto = (typeof TIPOS_PRODUCTO)[number];

export const ETIQUETAS_TIPO: Record<TipoProducto, string> = {
  vinilo: "Vinilo",
  cd: "CD",
  merch: "Merch",
  accesorio: "Accesorio",
};

export const ESTADOS_PRODUCTO = [
  "borrador",
  "publicado",
  "archivado",
] as const;

export type EstadoProducto = (typeof ESTADOS_PRODUCTO)[number];

export const ETIQUETAS_ESTADO_PRODUCTO: Record<EstadoProducto, string> = {
  borrador: "Borrador",
  publicado: "Publicado",
  archivado: "Archivado",
};

const textoOpcional = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value));

const enteroOpcional = z
  .string()
  .trim()
  .transform((value) => {
    if (value === "") {
      return null;
    }

    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : Number.NaN;
  })
  .refine((value) => value === null || Number.isFinite(value), {
    message: "Debe ser un número entero",
  });

const precioRequerido = z
  .string()
  .trim()
  .min(1, "El precio es obligatorio")
  .refine((value) => /^\d+(?:[.,]\d{1,2})?$/.test(value), {
    message: "Usa un precio como 29.99",
  })
  .transform((value) => Math.round(Number(value.replace(",", ".")) * 100))
  .refine((value) => value > 0, {
    message: "El precio debe ser mayor a 0",
  });

const precioOpcional = z
  .string()
  .trim()
  .transform((value) => {
    if (value === "") {
      return null;
    }

    if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) {
      return Number.NaN;
    }

    return Math.round(Number(value.replace(",", ".")) * 100);
  })
  .refine(
    (value) =>
      value === null || (Number.isFinite(value) && Number(value) > 0),
    { message: "Usa un precio como 34.99" },
  );

export const productoSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, "El nombre es obligatorio")
      .max(160, "El nombre es demasiado largo"),
    slug: z.string().trim().max(80, "El slug es demasiado largo"),
    tipo: z.enum(TIPOS_PRODUCTO, {
      message: "Selecciona un tipo de producto",
    }),
    precioCentavos: precioRequerido,
    precioAnteriorCentavos: precioOpcional,
    descripcionCorta: z
      .string()
      .trim()
      .min(1, "La descripción corta es obligatoria")
      .max(300, "La descripción corta es demasiado larga"),
    descripcionLarga: textoOpcional,
    categoriaId: z
      .string()
      .trim()
      .min(1, "Selecciona una categoría")
      .transform((value) => Number(value))
      .refine((value) => Number.isInteger(value) && value > 0, {
        message: "Selecciona una categoría",
      }),
    stock: z
      .string()
      .trim()
      .min(1, "El stock es obligatorio")
      .transform((value) => Number(value))
      .refine((value) => Number.isInteger(value) && value >= 0, {
        message: "El stock debe ser un entero mayor o igual a 0",
      }),
    estado: z.enum(ESTADOS_PRODUCTO, {
      message: "Selecciona un estado",
    }),
    sku: textoOpcional,
    destacado: z.preprocess(
      (value) => value === "on" || value === "true" || value === "1",
      z.boolean(),
    ),
    artista: textoOpcional,
    genero: textoOpcional,
    sello: textoOpcional,
    anio: enteroOpcional,
    formato: textoOpcional,
    velocidad: textoOpcional,
    peso: textoOpcional,
    numeroDiscos: enteroOpcional,
    colorEdicion: textoOpcional,
    edicion: textoOpcional,
    tracklist: textoOpcional,
    tipoMerch: textoOpcional,
    talla: textoOpcional,
    color: textoOpcional,
    material: textoOpcional,
    dimensiones: textoOpcional,
    tipoAccesorio: textoOpcional,
    marca: textoOpcional,
    compatibilidad: textoOpcional,
  })
  .superRefine((data, ctx) => {
    if (data.estado !== "publicado") {
      return;
    }

    const requerido = (campo: keyof typeof data, mensaje: string) => {
      if (!data[campo]) {
        ctx.addIssue({
          code: "custom",
          path: [campo],
          message: mensaje,
        });
      }
    };

    if (data.tipo === "vinilo") {
      requerido("artista", "El artista es obligatorio para publicar un vinilo");
      requerido("formato", "El formato es obligatorio para publicar un vinilo");
    }

    if (data.tipo === "cd") {
      requerido("artista", "El artista es obligatorio para publicar un CD");
    }

    if (data.tipo === "merch") {
      requerido(
        "tipoMerch",
        "El tipo de merch es obligatorio para publicar",
      );
    }

    if (data.tipo === "accesorio") {
      requerido(
        "tipoAccesorio",
        "El tipo de accesorio es obligatorio para publicar",
      );
    }
  });

export type ProductoValidado = z.infer<typeof productoSchema>;

export const categoriaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre es demasiado largo"),
  slug: z.string().trim().max(80, "El slug es demasiado largo"),
  descripcion: z
    .string()
    .trim()
    .max(500, "La descripción es demasiado larga"),
});

export type CategoriaValidada = z.infer<typeof categoriaSchema>;

export function erroresDeZod(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}
