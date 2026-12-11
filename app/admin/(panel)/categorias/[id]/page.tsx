import { notFound } from "next/navigation";

import { CategoriaForm } from "@/components/admin/categoria-form";
import { PageHeader } from "@/components/admin/page-header";
import { getCategoria } from "@/lib/admin/queries";
import { actualizarCategoria } from "../actions";

export const instant = false;

export default async function EditarCategoriaPage(
  props: PageProps<"/admin/categorias/[id]">,
) {
  const { id } = await props.params;
  const categoriaId = Number(id);

  if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
    notFound();
  }

  const categoria = await getCategoria(categoriaId);

  if (!categoria) {
    notFound();
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        title="Editar categoría"
        description={`Modificando "${categoria.nombre}".`}
      />
      <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <CategoriaForm
          action={actualizarCategoria.bind(null, categoria.id)}
          categoria={categoria}
        />
      </div>
    </div>
  );
}
