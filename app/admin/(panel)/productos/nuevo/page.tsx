import { ProductoForm } from "@/components/admin/producto-form";
import { PageHeader } from "@/components/admin/page-header";
import { getCategoriasOpciones } from "@/lib/admin/queries";
import { crearProducto } from "../actions";

export const instant = false;

export default async function NuevoProductoPage() {
  const categorias = await getCategoriasOpciones();

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Nuevo producto"
        description="Puedes guardarlo como borrador y publicarlo cuando tenga imagen, precio y datos completos."
      />
      <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <ProductoForm action={crearProducto} categorias={categorias} />
      </div>
    </div>
  );
}
