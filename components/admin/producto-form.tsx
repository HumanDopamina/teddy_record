"use client";

import { ImageIcon, X } from "lucide-react";
import Image from "next/image";
import { useActionState, useState } from "react";

import { SubmitButton } from "@/components/admin/submit-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  initialFormState,
  type FormState,
} from "@/lib/admin/action-result";
import { precioParaInput } from "@/lib/admin/format";
import {
  ETIQUETAS_TIPO,
  TIPOS_PRODUCTO,
  type TipoProducto,
} from "@/lib/admin/validation";

type CategoriaOpcion = {
  id: number;
  nombre: string;
};

type Producto = {
  id: number;
  nombre: string;
  slug: string;
  tipo: string;
  precioCentavos: number;
  precioAnteriorCentavos: number | null;
  descripcionCorta: string;
  descripcionLarga: string | null;
  imagenPrincipal: string;
  galeria: string | null;
  categoriaId: number;
  stock: number;
  estado: string;
  sku: string | null;
  destacado: boolean;
  artista: string | null;
  genero: string | null;
  sello: string | null;
  anio: number | null;
  formato: string | null;
  velocidad: string | null;
  peso: string | null;
  numeroDiscos: number | null;
  colorEdicion: string | null;
  edicion: string | null;
  tracklist: string | null;
  tipoMerch: string | null;
  talla: string | null;
  color: string | null;
  material: string | null;
  dimensiones: string | null;
  tipoAccesorio: string | null;
  marca: string | null;
  compatibilidad: string | null;
};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) {
    return null;
  }

  return <p className="text-sm text-destructive">{messages[0]}</p>;
}

function Campo({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string[];
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      <FieldError messages={error} />
    </div>
  );
}

export function ProductoForm({
  action,
  categorias,
  producto,
}: {
  action: (prevState: FormState, formData: FormData) => Promise<FormState>;
  categorias: CategoriaOpcion[];
  producto?: Producto;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const [tipo, setTipo] = useState<TipoProducto>(
    (producto?.tipo as TipoProducto | undefined) ?? "vinilo",
  );
  const publicado = producto?.estado === "publicado";

  const galeria = producto?.galeria
    ? producto.galeria.split(",").filter(Boolean)
    : [];

  return (
    <form action={formAction} className="space-y-8">
      {state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Datos generales</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Campo
              label="Nombre"
              htmlFor="nombre"
              error={state.errors?.nombre}
            >
              <Input
                id="nombre"
                name="nombre"
                required
                defaultValue={producto?.nombre}
                aria-invalid={state.errors?.nombre ? true : undefined}
              />
            </Campo>
          </div>

          <Campo
            label="Slug"
            htmlFor="slug"
            error={state.errors?.slug}
            hint="Si lo dejas vacío se genera desde el nombre."
          >
            <Input
              id="slug"
              name="slug"
              defaultValue={producto?.slug}
              aria-invalid={state.errors?.slug ? true : undefined}
            />
          </Campo>

          <Campo label="Tipo" htmlFor="tipo" error={state.errors?.tipo}>
            <Select
              name="tipo"
              value={tipo}
              onValueChange={(value) => {
                if (value) {
                  setTipo(value as TipoProducto);
                }
              }}
              items={TIPOS_PRODUCTO.map((value) => ({
                value,
                label: ETIQUETAS_TIPO[value],
              }))}
              required
            >
              <SelectTrigger id="tipo" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPOS_PRODUCTO.map((value) => (
                  <SelectItem key={value} value={value}>
                    {ETIQUETAS_TIPO[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>

          <Campo
            label="Categoría"
            htmlFor="categoriaId"
            error={state.errors?.categoriaId}
          >
            <Select
              name="categoriaId"
              defaultValue={
                producto ? String(producto.categoriaId) : undefined
              }
              items={categorias.map((categoria) => ({
                value: String(categoria.id),
                label: categoria.nombre,
              }))}
              required
            >
              <SelectTrigger id="categoriaId" className="w-full">
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((categoria) => (
                  <SelectItem key={categoria.id} value={String(categoria.id)}>
                    {categoria.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>


          <Campo
            label="Precio (USD)"
            htmlFor="precio"
            error={state.errors?.precioCentavos}
          >
            <Input
              id="precio"
              name="precio"
              inputMode="decimal"
              placeholder="29.99"
              required
              defaultValue={precioParaInput(producto?.precioCentavos)}
              aria-invalid={state.errors?.precioCentavos ? true : undefined}
            />
          </Campo>

          <Campo
            label="Precio anterior (USD)"
            htmlFor="precioAnterior"
            error={state.errors?.precioAnteriorCentavos}
            hint="Solo se guarda si es mayor al precio actual."
          >
            <Input
              id="precioAnterior"
              name="precioAnterior"
              inputMode="decimal"
              placeholder="34.99"
              defaultValue={precioParaInput(producto?.precioAnteriorCentavos)}
              aria-invalid={
                state.errors?.precioAnteriorCentavos ? true : undefined
              }
            />
          </Campo>

          <Campo label="Stock" htmlFor="stock" error={state.errors?.stock}>
            <Input
              id="stock"
              name="stock"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={producto?.stock ?? 0}
              aria-invalid={state.errors?.stock ? true : undefined}
            />
          </Campo>

          <Campo
            label="SKU"
            htmlFor="sku"
            error={state.errors?.sku}
            hint={
              producto?.sku
                ? "Identificador único. Puedes cambiarlo manualmente si lo necesitas."
                : "Opcional. Si lo dejas vacío se genera automáticamente según el tipo (ej. VIN-000123)."
            }
          >
            <Input
              id="sku"
              name="sku"
              defaultValue={producto?.sku ?? ""}
              placeholder="Se genera automáticamente"
              aria-invalid={state.errors?.sku ? true : undefined}
            />
          </Campo>

          <div className="flex items-center gap-2 pt-1 sm:col-span-2">
            <Checkbox
              id="destacado"
              name="destacado"
              defaultChecked={producto?.destacado}
            />
            <div>
              <Label htmlFor="destacado">Destacado en inicio</Label>
              <p className="text-xs text-muted-foreground">
                Aparece en el carrusel principal del inicio y en la sección
                &quot;Selección destacada&quot;. Solo aplica si está publicado.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Descripciones</h2>

        <Campo
          label="Descripción corta"
          htmlFor="descripcionCorta"
          error={state.errors?.descripcionCorta}
        >
          <Textarea
            id="descripcionCorta"
            name="descripcionCorta"
            rows={2}
            required
            defaultValue={producto?.descripcionCorta}
            aria-invalid={state.errors?.descripcionCorta ? true : undefined}
          />
        </Campo>

        <Campo
          label="Descripción larga"
          htmlFor="descripcionLarga"
          error={state.errors?.descripcionLarga}
        >
          <Textarea
            id="descripcionLarga"
            name="descripcionLarga"
            rows={5}
            defaultValue={producto?.descripcionLarga ?? ""}
          />
        </Campo>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Imágenes</h2>
        <p className="text-sm text-muted-foreground">
          Formatos: JPG, PNG, WEBP, AVIF o GIF. Máximo 5 MB por imagen.
          {process.env.NODE_ENV === "production"
            ? " En la demo desplegada, los archivos subidos son temporales."
            : " En local se guardan en public/uploads/productos."}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            label="Imagen principal"
            htmlFor="imagenPrincipalFile"
            error={state.errors?.imagenPrincipal}
          >
            {producto?.imagenPrincipal ? (
              <div className="mb-2 w-fit overflow-hidden rounded-lg ring-1 ring-foreground/10">
                <Image
                  src={producto.imagenPrincipal}
                  alt={producto.nombre}
                  width={160}
                  height={160}
                  className="size-40 object-cover"
                />
              </div>
            ) : (
              <div className="mb-2 flex size-40 items-center justify-center rounded-lg border border-dashed text-muted-foreground">
                <ImageIcon className="size-8" />
              </div>
            )}
            <Input
              id="imagenPrincipalFile"
              name="imagenPrincipalFile"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            />
          </Campo>

          <Campo
            label="Galería"
            htmlFor="galeriaFiles"
            error={state.errors?.galeria}
            hint="Puedes subir varias imágenes a la vez."
          >
            <Input
              id="galeriaFiles"
              name="galeriaFiles"
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            />
          </Campo>
        </div>

        {galeria.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Galería actual</p>
            <div className="flex flex-wrap gap-3">
              {galeria.map((imagen) => (
                <div key={imagen} className="space-y-1">
                  <Image
                    src={imagen}
                    alt="Imagen de la galería"
                    width={96}
                    height={96}
                    className="size-24 rounded-lg object-cover ring-1 ring-foreground/10"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      name="eliminarGaleria"
                      value={imagen}
                      className="size-3.5 accent-destructive"
                    />
                    <X className="size-3" />
                    Eliminar
                  </label>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">
          Campos de {ETIQUETAS_TIPO[tipo].toLowerCase()}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {(tipo === "vinilo" || tipo === "cd") && (
            <>
              <Campo
                label="Artista"
                htmlFor="artista"
                error={state.errors?.artista}
                hint={
                  publicado ? "Obligatorio para un producto publicado." : "Obligatorio para publicar."
                }
              >
                <Input
                  id="artista"
                  name="artista"
                  defaultValue={producto?.artista ?? ""}
                  aria-invalid={state.errors?.artista ? true : undefined}
                />
              </Campo>
              <Campo label="Género" htmlFor="genero">
                <Input
                  id="genero"
                  name="genero"
                  defaultValue={producto?.genero ?? ""}
                />
              </Campo>
              <Campo label="Sello discográfico" htmlFor="sello">
                <Input
                  id="sello"
                  name="sello"
                  defaultValue={producto?.sello ?? ""}
                />
              </Campo>
              <Campo label="Año" htmlFor="anio">
                <Input
                  id="anio"
                  name="anio"
                  type="number"
                  min={1900}
                  max={2100}
                  defaultValue={producto?.anio ?? ""}
                />
              </Campo>
              <Campo label="Número de discos" htmlFor="numeroDiscos">
                <Input
                  id="numeroDiscos"
                  name="numeroDiscos"
                  type="number"
                  min={1}
                  defaultValue={producto?.numeroDiscos ?? ""}
                />
              </Campo>
            </>
          )}

          {tipo === "vinilo" && (
            <>
              <Campo
                label="Formato"
                htmlFor="formato"
                error={state.errors?.formato}
                hint={
                  publicado ? "Obligatorio para un producto publicado." : "Obligatorio para publicar."
                }
              >
                <Input
                  id="formato"
                  name="formato"
                  placeholder='12", 10" o 7"'
                  defaultValue={producto?.formato ?? ""}
                  aria-invalid={state.errors?.formato ? true : undefined}
                />
              </Campo>
              <Campo label="Velocidad" htmlFor="velocidad">
                <Input
                  id="velocidad"
                  name="velocidad"
                  placeholder="33⅓ RPM"
                  defaultValue={producto?.velocidad ?? ""}
                />
              </Campo>
              <Campo label="Peso" htmlFor="peso">
                <Input
                  id="peso"
                  name="peso"
                  placeholder="180 g"
                  defaultValue={producto?.peso ?? ""}
                />
              </Campo>
              <Campo label="Color / edición" htmlFor="colorEdicion">
                <Input
                  id="colorEdicion"
                  name="colorEdicion"
                  defaultValue={producto?.colorEdicion ?? ""}
                />
              </Campo>
            </>
          )}

          {tipo === "cd" && (
            <Campo label="Edición" htmlFor="edicion">
              <Input
                id="edicion"
                name="edicion"
                placeholder="Estándar, deluxe, limitada"
                defaultValue={producto?.edicion ?? ""}
              />
            </Campo>
          )}

          {(tipo === "vinilo" || tipo === "cd") && (
            <div className="sm:col-span-2">
              <Campo label="Tracklist" htmlFor="tracklist">
                <Textarea
                  id="tracklist"
                  name="tracklist"
                  rows={5}
                  defaultValue={producto?.tracklist ?? ""}
                />
              </Campo>
            </div>
          )}

          {tipo === "merch" && (
            <>
              <Campo label="Artista o diseño" htmlFor="artista">
                <Input
                  id="artista"
                  name="artista"
                  defaultValue={producto?.artista ?? ""}
                />
              </Campo>
              <Campo
                label="Tipo de merch"
                htmlFor="tipoMerch"
                error={state.errors?.tipoMerch}
                hint={
                  publicado ? "Obligatorio para un producto publicado." : "Obligatorio para publicar."
                }
              >
                <Input
                  id="tipoMerch"
                  name="tipoMerch"
                  placeholder="Camiseta, hoodie, gorra…"
                  defaultValue={producto?.tipoMerch ?? ""}
                  aria-invalid={state.errors?.tipoMerch ? true : undefined}
                />
              </Campo>
              <Campo label="Talla" htmlFor="talla">
                <Input
                  id="talla"
                  name="talla"
                  defaultValue={producto?.talla ?? ""}
                />
              </Campo>
              <Campo label="Color" htmlFor="color">
                <Input
                  id="color"
                  name="color"
                  defaultValue={producto?.color ?? ""}
                />
              </Campo>
              <Campo label="Material" htmlFor="material">
                <Input
                  id="material"
                  name="material"
                  defaultValue={producto?.material ?? ""}
                />
              </Campo>
              <Campo label="Dimensiones" htmlFor="dimensiones">
                <Input
                  id="dimensiones"
                  name="dimensiones"
                  defaultValue={producto?.dimensiones ?? ""}
                />
              </Campo>
            </>
          )}

          {tipo === "accesorio" && (
            <>
              <Campo
                label="Tipo de accesorio"
                htmlFor="tipoAccesorio"
                error={state.errors?.tipoAccesorio}
                hint={
                  publicado ? "Obligatorio para un producto publicado." : "Obligatorio para publicar."
                }
              >
                <Input
                  id="tipoAccesorio"
                  name="tipoAccesorio"
                  placeholder="Funda, limpiador, aguja…"
                  defaultValue={producto?.tipoAccesorio ?? ""}
                  aria-invalid={
                    state.errors?.tipoAccesorio ? true : undefined
                  }
                />
              </Campo>
              <Campo label="Marca" htmlFor="marca">
                <Input
                  id="marca"
                  name="marca"
                  defaultValue={producto?.marca ?? ""}
                />
              </Campo>
              <Campo label="Compatibilidad" htmlFor="compatibilidad">
                <Input
                  id="compatibilidad"
                  name="compatibilidad"
                  defaultValue={producto?.compatibilidad ?? ""}
                />
              </Campo>
              <Campo label="Material" htmlFor="material">
                <Input
                  id="material"
                  name="material"
                  defaultValue={producto?.material ?? ""}
                />
              </Campo>
              <Campo label="Dimensiones" htmlFor="dimensiones">
                <Input
                  id="dimensiones"
                  name="dimensiones"
                  defaultValue={producto?.dimensiones ?? ""}
                />
              </Campo>
            </>
          )}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <SubmitButton>
          {producto ? "Guardar cambios" : "Crear producto"}
        </SubmitButton>
        <p className="text-xs text-muted-foreground">
          {!producto
            ? "Se guardará como borrador. Podrás publicarlo cuando esté listo."
            : publicado
              ? "Este producto está publicado: al guardar se validan los campos obligatorios."
              : "Los cambios se guardan sin cambiar el estado. Usa las acciones para publicar o archivar."}
        </p>
      </div>
    </form>
  );
}
