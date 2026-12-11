import { Pencil } from "lucide-react";
import Link from "next/link";

import { ActionButton } from "@/components/admin/action-button";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCategorias } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";
import { eliminarCategoria } from "./actions";

export const instant = false;

export default async function CategoriasPage() {
  const categorias = await getCategorias();

  return (
    <>
      <PageHeader
        title="Categorías"
        description="Agrupa el catálogo. Una categoría con productos no se puede eliminar."
        actions={
          <Link
            href="/admin/categorias/nuevo"
            className={cn(buttonVariants())}
          >
            Nueva categoría
          </Link>
        }
      />

      {categorias.length === 0 ? (
        <EmptyState
          title="Todavía no hay categorías"
          description="Crea la primera categoría para empezar a organizar el catálogo."
        />
      ) : (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categorias.map((categoria) => (
                <TableRow key={categoria.id}>
                  <TableCell>
                    <p className="font-medium">{categoria.nombre}</p>
                    {categoria.descripcion ? (
                      <p className="max-w-md truncate text-xs text-muted-foreground">
                        {categoria.descripcion}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                      {categoria.slug}
                    </code>
                  </TableCell>
                  <TableCell>{categoria._count.productos}</TableCell>
                  <TableCell>
                    <div className="flex items-start justify-end gap-2">
                      <Link
                        href={`/admin/categorias/${categoria.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                        )}
                      >
                        <Pencil className="size-4" />
                        Editar
                      </Link>
                      {categoria._count.productos === 0 ? (
                        <ActionButton
                          action={eliminarCategoria.bind(null, categoria.id)}
                          label="Eliminar"
                          variant="destructive"
                          confirmTitle="¿Eliminar esta categoría?"
                          confirmDescription={`Se eliminará "${categoria.nombre}" de forma permanente.`}
                          confirmLabel="Eliminar"
                        />
                      ) : (
                        <span className="px-2 text-xs text-muted-foreground">
                          En uso
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
