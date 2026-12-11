import Image from "next/image";

export function ProductGallery({
  nombre,
  imagenPrincipal,
  galeria,
}: {
  nombre: string;
  imagenPrincipal: string;
  galeria: string | null;
}) {
  const imagenes = [
    imagenPrincipal,
    ...(galeria ? galeria.split(",").map((s) => s.trim()).filter(Boolean) : []),
  ].filter(Boolean);

  const principal = imagenes[0];

  return (
    <div className="space-y-3">
      <div className="panel relative aspect-square overflow-hidden bg-muted">
        {principal ? (
          <Image
            src={principal}
            alt={nombre}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            <span className="font-marker rotate-[-8deg] text-3xl text-muted-foreground/50">no image</span>
          </div>
        )}
      </div>

      {imagenes.length > 1 ? (
        <div className="grid grid-cols-5 gap-2">
          {imagenes.map((imagen, index) => (
            <div
              key={`${imagen}-${index}`}
              className="relative aspect-square overflow-hidden border-2 border-foreground bg-muted"
            >
              <Image
                src={imagen}
                alt={`${nombre} ${index + 1}`}
                fill
                className="object-cover"
                sizes="10vw"
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
