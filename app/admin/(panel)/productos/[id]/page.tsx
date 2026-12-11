import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionButton } from "@/components/admin/action-button";
import { PageHeader } from "@/components/admin/page-header";
import { ProductoEstadoBar } from "@/components/admin/producto-estado-bar";
import { ProductoForm } from "@/components/admin/producto-form";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatearFechaHora } from "@/lib/admin/format";
import { getCategoriasOpciones, getProducto } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";
import { actualizarProducto, eliminarProducto } from "../actions";

export const instant = false;

export default async function EditarProductoPage(
  props: PageProps<"/admin/productos/[id]">,
) {
  const { id } = await props.params;
  const productoId = Number(id);

  if (!Number.isInteger(productoId) || productoId <= 0) {
    notFound();
  }

  const [producto, categorias] = await Promise.all([
    getProducto(productoId),
    getCategoriasOpciones(),
  ]);

  if (!producto) {
    notFound();
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Editar producto"
        description={`Última actualización: ${formatearFechaHora(producto.updatedAt)}.`}
        actions={
          <Link
            href="/admin/productos"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <ArrowLeft className="size-4" />
            Volver
          </Link>
        }
      />

      <ProductoEstadoBar
        productoId={producto.id}
        estado={producto.estado}
        stock={producto.stock}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span>{producto.categoria.nombre}</span>
        <span aria-hidden="true">·</span>
        <span>Stock: {producto.stock}</span>
        <span aria-hidden="true">·</span>
        <span>{producto.destacado ? "Destacado" : "Sin destacar"}</span>
      </div>

      <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <ProductoForm
          action={actualizarProducto.bind(null, producto.id)}
          categorias={categorias}
          producto={producto}
        />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Zona de riesgo</CardTitle>
          <CardDescription>
            Si el producto ya tiene ventas registradas se archiva en lugar de eliminarse
            para conservar el historial. Las imágenes asociadas se borran del
            disco cuando el producto se elimina por completo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActionButton
            action={eliminarProducto.bind(null, producto.id)}
            label="Eliminar producto"
            variant="destructive"
            confirmTitle="¿Eliminar este producto?"
            confirmDescription={`Se eliminará "${producto.nombre}" de forma permanente. Si tiene ventas registradas, se archivará.`}
            confirmLabel="Eliminar"
            redirectTo="/admin/productos"
          />
          {producto.estado !== "borrador" && producto.estado !== "archivado" ? (
            <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <Trash2 className="size-3" />
              También puedes archivarlo desde las acciones superiores sin
              borrar sus datos.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
