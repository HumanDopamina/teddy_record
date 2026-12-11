import { Disc3 } from "lucide-react";
import { redirect } from "next/navigation";

import { isAdminAuthenticated } from "@/lib/admin/auth";
import { LoginForm } from "./login-form";

export const instant = false;

export default async function LoginPage(props: PageProps<"/admin/login">) {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  const searchParams = await props.searchParams;
  const next =
    typeof searchParams.next === "string" ? searchParams.next : undefined;

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm rounded-xl bg-card p-6 ring-1 ring-foreground/10">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Disc3 className="size-6" />
          </div>
          <h1 className="text-xl font-semibold">Admin de la tienda</h1>
          <p className="text-sm text-muted-foreground">
            Ingresa la contraseña para gestionar el catálogo y los pedidos.
          </p>
        </div>

        <LoginForm next={next} />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Autenticación simple de la v1. La contraseña vive en{" "}
          <code className="rounded bg-muted px-1 py-0.5">ADMIN_PASSWORD</code>.
        </p>
      </div>
    </div>
  );
}
