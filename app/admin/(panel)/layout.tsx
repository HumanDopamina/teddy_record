import { LogOut } from "lucide-react";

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
    <div className="min-h-screen w-full bg-muted/30">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col lg:flex-row">
        <aside className="flex shrink-0 flex-col gap-6 border-b bg-background p-4 lg:w-60 lg:border-r lg:border-b-0">
          <div className="px-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Tienda de música
            </p>
            <p className="text-lg font-semibold">Administración</p>
          </div>

          <AdminNav />

          <form action={logoutAction} className="mt-auto">
            <Button
              type="submit"
              variant="outline"
              className="w-full justify-start"
            >
              <LogOut className="size-4" />
              Cerrar sesión
            </Button>
          </form>
        </aside>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
