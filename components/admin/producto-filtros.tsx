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
  ESTADOS_PRODUCTO,
  ETIQUETAS_ESTADO_PRODUCTO,
  ETIQUETAS_TIPO,
  TIPOS_PRODUCTO,
} from "@/lib/admin/validation";
import { cn } from "@/lib/utils";

type CategoriaOpcion = {
  id: number;
  nombre: string;
};

/**
 * Filtros del listado de productos. Es un formulario GET para que el estado de
 * la búsqueda viva en la URL y se pueda compartir o recargar sin perderlo.
 * Base UI envía el valor del Select mediante un input oculto con `name`.
 */
export function ProductoFiltros({
  categorias,
  valores,
}: {
  categorias: CategoriaOpcion[];
  valores: {
    q?: string;
    tipo?: string;
    categoriaId?: string;
    estado?: string;
  };
}) {
  return (
    <form
      action="/admin/productos"
      method="get"
      className="mb-4 grid gap-2 rounded-xl bg-card p-3 ring-1 ring-foreground/10 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]"
    >
      <Input
        name="q"
        defaultValue={valores.q}
        placeholder="Buscar por nombre, artista o SKU"
        aria-label="Buscar productos"
      />

      <Select name="tipo" defaultValue={valores.tipo ?? "todos"}>
        <SelectTrigger className="w-full" aria-label="Filtrar por tipo">
          <SelectValue placeholder="Todos los tipos" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los tipos</SelectItem>
          {TIPOS_PRODUCTO.map((tipo) => (
            <SelectItem key={tipo} value={tipo}>
              {ETIQUETAS_TIPO[tipo]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        name="categoriaId"
        defaultValue={valores.categoriaId ?? "todas"}
      >
        <SelectTrigger className="w-full" aria-label="Filtrar por categoría">
          <SelectValue placeholder="Todas las categorías" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas las categorías</SelectItem>
          {categorias.map((categoria) => (
            <SelectItem key={categoria.id} value={String(categoria.id)}>
              {categoria.nombre}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select name="estado" defaultValue={valores.estado ?? "todos"}>
        <SelectTrigger className="w-full" aria-label="Filtrar por estado">
          <SelectValue placeholder="Todos los estados" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos los estados</SelectItem>
          {ESTADOS_PRODUCTO.map((estado) => (
            <SelectItem key={estado} value={estado}>
              {ETIQUETAS_ESTADO_PRODUCTO[estado]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          Filtrar
        </Button>
        <Link
          href="/admin/productos"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Limpiar
        </Link>
      </div>
    </form>
  );
}
