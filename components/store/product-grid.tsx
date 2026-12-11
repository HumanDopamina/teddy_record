import { ProductCard, type ProductoCardData } from "./product-card";

export function ProductGrid({ productos }: { productos: ProductoCardData[] }) {
  if (productos.length === 0) {
    return (
      <div className="border-2 border-dashed border-foreground px-6 py-12 text-center">
        <p className="font-marker text-2xl text-muted-foreground">nada por acá...</p>
        <p className="mt-2 text-sm text-muted-foreground">No hay productos para mostrar.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {productos.map((producto) => (
        <ProductCard key={producto.slug} producto={producto} />
      ))}
    </div>
  );
}
