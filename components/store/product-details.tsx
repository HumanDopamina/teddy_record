type Producto = {
  tipo: string;
  descripcionLarga: string | null;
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

function Fila({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="grid grid-cols-[160px_1fr] gap-3 border-b-2 border-foreground/10 py-3 text-sm">
      <dt className="font-bold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function ProductDetails({ producto }: { producto: Producto }) {
  const esMusica = producto.tipo === "vinilo" || producto.tipo === "cd";

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Descripción</h2>
        {producto.descripcionLarga ? (
          <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
            {producto.descripcionLarga}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Sin descripción adicional.</p>
        )}

        {producto.tracklist ? (
          <div className="border-2 border-foreground bg-card p-4 shadow-[4px_4px_0_0_var(--foreground)]">
            <h3 className="mb-2 font-marker text-xl">tracklist</h3>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-muted-foreground">
              {producto.tracklist}
            </pre>
          </div>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Detalles</h2>
        <dl className="border-t-2 border-foreground/10">
          {esMusica ? (
            <>
              <Fila label="Artista" value={producto.artista} />
              <Fila label="Género" value={producto.genero} />
              <Fila label="Sello" value={producto.sello} />
              <Fila label="Año" value={producto.anio} />
              <Fila label="Formato" value={producto.formato} />
              <Fila label="Velocidad" value={producto.velocidad} />
              <Fila label="Peso" value={producto.peso} />
              <Fila label="N.º de discos" value={producto.numeroDiscos} />
              <Fila label="Color / edición" value={producto.colorEdicion} />
              <Fila label="Edición" value={producto.edicion} />
            </>
          ) : null}

          {producto.tipo === "merch" ? (
            <>
              <Fila label="Artista / diseño" value={producto.artista} />
              <Fila label="Tipo" value={producto.tipoMerch} />
              <Fila label="Talla" value={producto.talla} />
              <Fila label="Color" value={producto.color} />
              <Fila label="Material" value={producto.material} />
              <Fila label="Dimensiones" value={producto.dimensiones} />
            </>
          ) : null}

          {producto.tipo === "accesorio" ? (
            <>
              <Fila label="Tipo" value={producto.tipoAccesorio} />
              <Fila label="Marca" value={producto.marca} />
              <Fila label="Compatibilidad" value={producto.compatibilidad} />
              <Fila label="Material" value={producto.material} />
              <Fila label="Dimensiones" value={producto.dimensiones} />
            </>
          ) : null}
        </dl>
      </section>
    </div>
  );
}
