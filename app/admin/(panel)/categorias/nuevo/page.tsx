import { PageHeader } from "@/components/admin/page-header";
import { CategoriaForm } from "@/components/admin/categoria-form";
import { crearCategoria } from "../actions";

export const instant = false;

export default function NuevaCategoriaPage() {
  return (
    <div className="max-w-xl">
      <PageHeader
        title="Nueva categoría"
        description="El slug se genera desde el nombre si lo dejas vacío."
      />
      <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <CategoriaForm action={crearCategoria} />
      </div>
    </div>
  );
}
