import { Pencil, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ActionButton } from "@/components/admin/action-button";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { Pagination } from "@/components/admin/pagination";
import { ProductoFiltros } from "@/components/admin/producto-filtros";
import { EstadoProductoBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatearPrecio } from "@/lib/admin/format";
import {
  getCategoriasOpciones,
  getProductos,
  PRODUCTOS_POR_PAGINA,
} from "@/lib/admin/queries";
import { ETIQUETAS_TIPO, type TipoProducto } from "@/lib/admin/validation";
import { cn } from "@/lib/utils";
import { cambiarEstadoProducto } from "./actions";

export const instant = false;

function primerValor(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProductosPage(
  props: PageProps<"/admin/productos">,
) {
  const searchParams = await props.searchParams;

  const q = primerValor(searchParams.q)?.trim() || undefined;
  const tipo = primerValor(searchParams.tipo);
  const categoriaId = primerValor(searchParams.categoriaId);
  const estado = primerValor(searchParams.estado);
  const page = Number(primerValor(searchParams.page)) || 1;

  const [{ productos, total, page: paginaActual }, categorias] =
    await Promise.all([
      getProductos({
        q,
        tipo: tipo && tipo !== "todos" ? tipo : undefined,
        categoriaId:
          categoriaId && categoriaId !== "todas" ? categoriaId : undefined,
        estado: estado && estado !== "todos" ? estado : undefined,
        page,
      }),
      getCategoriasOpciones(),
    ]);

  return (
    <>
      <PageHeader
        title="Productos"
        description="Gestiona el catálogo, el stock y la publicación de cada producto."
        actions={
          <Link
            href="/admin/productos/nuevo"
            className={cn(buttonVariants())}
          >
            <Plus className="size-4" />
            Nuevo producto
          </Link>
        }
      />

      <ProductoFiltros
        categorias={categorias}
        valores={{ q, tipo, categoriaId, estado }}
      />

      {productos.length === 0 ? (
        <EmptyState
          title="No hay productos que coincidan"
          description="Prueba con otros filtros o crea el primer producto del catálogo."
          action={
            <Link
              href="/admin/productos/nuevo"
              className={cn(buttonVariants())}
            >
              <Plus className="size-4" />
              Nuevo producto
            </Link>
          }
        />
      ) : (
        <>
          <div className="rounded-xl bg-card ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productos.map((producto) => (
                  <TableRow key={producto.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {producto.imagenPrincipal ? (
                          <Image
                            src={producto.imagenPrincipal}
                            alt={producto.nombre}
                            width={48}
                            height={48}
                            className="size-12 rounded-lg object-cover ring-1 ring-foreground/10"
                          />
                        ) : (
                          <div className="flex size-12 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
                            Sin img.
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="max-w-[18rem] truncate font-medium">
                            {producto.nombre}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {producto.artista ?? producto.categoria.nombre}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {ETIQUETAS_TIPO[producto.tipo as TipoProducto] ??
                        producto.tipo}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">
                        {formatearPrecio(producto.precioCentavos)}
                      </p>
                      {producto.precioAnteriorCentavos ? (
                        <p className="text-xs text-muted-foreground line-through">
                          {formatearPrecio(producto.precioAnteriorCentavos)}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell>{producto.stock}</TableCell>
                    <TableCell>
                      <EstadoProductoBadge
                        estado={producto.estado}
                        stock={producto.stock}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-start justify-end gap-2">
                        <Link
                          href={`/admin/productos/${producto.id}`}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm" }),
                          )}
                        >
                          <Pencil className="size-4" />
                          Editar
                        </Link>

                        {producto.estado !== "publicado" ? (
                          <ActionButton
                            action={cambiarEstadoProducto.bind(
                              null,
                              producto.id,
                              "publicado",
                            )}
                            label="Publicar"
                            variant="secondary"
                          />
                        ) : (
                          <ActionButton
                            action={cambiarEstadoProducto.bind(
                              null,
                              producto.id,
                              "borrador",
                            )}
                            label="Mover a borrador"
                          />
                        )}

                        {producto.estado !== "archivado" ? (
                          <ActionButton
                            action={cambiarEstadoProducto.bind(
                              null,
                              producto.id,
                              "archivado",
                            )}
                            label="Archivar"
                            variant="ghost"
                            confirmTitle="¿Archivar este producto?"
                            confirmDescription={`"${producto.nombre}" dejará de mostrarse en la tienda, pero conservará su historial.`}
                            confirmLabel="Archivar"
                          />
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination
            basePath="/admin/productos"
            page={paginaActual}
            total={total}
            perPage={PRODUCTOS_POR_PAGINA}
            params={{ q, tipo, categoriaId, estado }}
          />
        </>
      )}
    </>
  );
}
