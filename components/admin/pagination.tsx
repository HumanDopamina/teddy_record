import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Pagination({
  basePath,
  page,
  total,
  perPage,
  params,
}: {
  basePath: string;
  page: number;
  total: number;
  perPage: number;
  params?: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  if (totalPages <= 1) {
    return null;
  }

  function urlPara(target: number) {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params ?? {})) {
      if (value) {
        search.set(key, value);
      }
    }

    search.set("page", String(target));
    return `${basePath}?${search.toString()}`;
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-2">
      <p className="text-sm text-muted-foreground">
        Página {page} de {totalPages} · {total} resultados
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link
            href={urlPara(page - 1)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <ChevronLeft className="size-4" />
            Anterior
          </Link>
        ) : null}
        {page < totalPages ? (
          <Link
            href={urlPara(page + 1)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Siguiente
            <ChevronRight className="size-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
