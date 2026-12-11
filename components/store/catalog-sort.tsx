export function CatalogSort({
  orden,
  baseParams,
}: {
  orden?: string;
  baseParams: Record<string, string | undefined>;
}) {
  return (
    <form action="/catalogo" className="flex items-center gap-2">
      {Object.entries(baseParams).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}
      <label htmlFor="orden" className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
        Ordenar
      </label>
      <select
        id="orden"
        name="orden"
        defaultValue={orden ?? "recientes"}
        className="border-2 border-foreground bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
      >
        <option value="recientes">Más recientes</option>
        <option value="precio-asc">Precio: menor a mayor</option>
        <option value="precio-desc">Precio: mayor a menor</option>
        <option value="nombre">Nombre</option>
      </select>
      <button type="submit" className="border-2 border-foreground px-3 py-2 text-sm font-bold uppercase hover:bg-foreground hover:text-background">
        OK
      </button>
    </form>
  );
}
