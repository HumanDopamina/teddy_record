"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  initialFormState,
  type FormState,
} from "@/lib/admin/action-result";

type Categoria = {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
};

export function CategoriaForm({
  action,
  categoria,
}: {
  action: (prevState: FormState, formData: FormData) => Promise<FormState>;
  categoria?: Categoria;
}) {
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="space-y-5">
      {state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="nombre">Nombre</Label>
        <Input
          id="nombre"
          name="nombre"
          required
          defaultValue={categoria?.nombre}
          aria-invalid={state.errors?.nombre ? true : undefined}
        />
        {state.errors?.nombre?.[0] ? (
          <p className="text-sm text-destructive">
            {state.errors.nombre[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          name="slug"
          defaultValue={categoria?.slug}
          placeholder="Se genera desde el nombre si lo dejas vacío"
          aria-invalid={state.errors?.slug ? true : undefined}
        />
        <p className="text-xs text-muted-foreground">
          URL amigable, por ejemplo <code>vinilos</code>. Si se repite, se
          agrega un sufijo.
        </p>
        {state.errors?.slug?.[0] ? (
          <p className="text-sm text-destructive">{state.errors.slug[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="descripcion">Descripción</Label>
        <Textarea
          id="descripcion"
          name="descripcion"
          rows={4}
          defaultValue={categoria?.descripcion ?? ""}
          aria-invalid={state.errors?.descripcion ? true : undefined}
        />
        {state.errors?.descripcion?.[0] ? (
          <p className="text-sm text-destructive">
            {state.errors.descripcion[0]}
          </p>
        ) : null}
      </div>

      <SubmitButton>
        {categoria ? "Guardar cambios" : "Crear categoría"}
      </SubmitButton>
    </form>
  );
}
