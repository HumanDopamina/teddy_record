"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ESTADOS_PEDIDO,
  ETIQUETAS_ESTADO_PEDIDO,
} from "@/lib/admin/pedidos";
import { cn } from "@/lib/utils";

/**
 * Filtros del listado de pedidos. Formulario GET: el estado queda en la URL.
 */
export function PedidoFiltros({
  valores,
}: {
  valores: {
    q?: string;
    estado?: string;
  };
}) {
  return (
    <form
      action="/admin/pedidos"
      method="get"
      className="mb-4 grid gap-2 rounded-xl bg-card p-3 ring-1 ring-foreground/10 sm:grid-cols-[1fr_auto_auto]"
    >
      <Input
        name="q"
        defaultValue={valores.q}
        placeholder="Buscar por cliente o email"
        aria-label="Buscar pedidos"
      />

      <Select name="estado" defaultValue={valores.estado ?? "todos"}>
        <SelectTrigger className="w-full sm:w-48" aria-label="Filtrar por estado">
          <SelectValue placeholder="Todos los estados" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los estados</SelectItem>
          {ESTADOS_PEDIDO.map((estado) => (
            <SelectItem key={estado} value={estado}>
              {ETIQUETAS_ESTADO_PEDIDO[estado]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          Filtrar
        </Button>
        <Link
          href="/admin/pedidos"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Limpiar
        </Link>
      </div>
    </form>
  );
}
