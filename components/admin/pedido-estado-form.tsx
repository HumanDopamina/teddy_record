"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ActionResult } from "@/lib/admin/action-result";
import {
  ETIQUETAS_ESTADO_PEDIDO,
  type EstadoPedido,
} from "@/lib/admin/pedidos";
import { cn } from "@/lib/utils";
import { actualizarEstadoPedido } from "@/app/admin/(panel)/pedidos/actions";

/**
 * Formulario de cambio de estado. Usa `useActionState` para poder mostrar
 * errores y funciona sin JavaScript (progressive enhancement). En caso de
 * éxito la Server Action redirige al mismo detalle, así que no hace falta
 * refrescar desde el cliente.
 */
export function PedidoEstadoForm({
  pedidoId,
  estadoActual,
  disponibles,
}: {
  pedidoId: number;
  estadoActual: EstadoPedido;
  disponibles: EstadoPedido[];
}) {
  const [state, formAction, pending] = useActionState(
    actualizarEstadoPedido.bind(null, pedidoId),
    {} as ActionResult,
  );

  if (disponibles.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        El pedido está en un estado final. No hay más cambios disponibles.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Select
          name="estado"
          defaultValue={disponibles[0] ?? estadoActual}
          items={disponibles.map((value) => ({
            value,
            label: ETIQUETAS_ESTADO_PEDIDO[value],
          }))}
        >
          <SelectTrigger className="w-full" aria-label="Nuevo estado">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {disponibles.map((value) => (
              <SelectItem key={value} value={value}>
                {ETIQUETAS_ESTADO_PEDIDO[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button type="submit" disabled={pending} className="shrink-0">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          Aplicar cambio
        </Button>
      </div>

      {state.message ? (
        <p
          className={cn(
            "text-sm",
            state.ok
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-destructive",
          )}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
