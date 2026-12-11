import { LogOut, Store } from "lucide-react";
import Link from "next/link";

import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { logoutAction } from "@/app/admin/login/actions";

export const instant = false;

export default async function PanelLayout({
  children,
}: LayoutProps<"/admin">) {
  await requireAdmin();

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        <aside className="flex shrink-0 flex-col gap-6 border-b-2 border-foreground bg-background p-4 lg:w-64 lg:border-r-2 lg:border-b-0">
          <div className="px-2">
            <Link href="/admin" className="group block leading-none">
              <span className="block font-heading text-3xl tracking-wide text-foreground">
                TEDDY
                <span className="text-accent">/</span>
                RECORD
              </span>
              <span className="font-marker text-sm text-muted-foreground">
                panel admin
              </span>
            </Link>
          </div>

          <AdminNav />

          <div className="mt-auto flex flex-col gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Store className="size-4" />
              Ver tienda
            </Link>
            <form action={logoutAction}>
              <Button
                type="submit"
                variant="outline"
                className="w-full justify-start border-foreground/20"
              >
                <LogOut className="size-4" />
                Cerrar sesión
              </Button>
            </form>
          </div>
        </aside>

        <main className="min-w-0 flex-1 bg-muted/20 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
