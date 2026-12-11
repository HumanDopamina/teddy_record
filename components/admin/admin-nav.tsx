"use client";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const enlaces = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/categorias", label: "Categorías", icon: Tags },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {enlaces.map((enlace) => {
        const activo =
          enlace.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(enlace.href);
        const Icono = enlace.icon;

        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              activo
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icono className="size-4" />
            {enlace.label}
          </Link>
        );
      })}
    </nav>
  );
}
