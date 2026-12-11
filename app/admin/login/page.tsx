import Link from "next/link";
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
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-sm border-2 border-foreground bg-background p-6 shadow-[6px_6px_0_0_var(--foreground)]">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Link href="/" className="group leading-none">
            <span className="block font-heading text-4xl tracking-wide text-foreground">
              TEDDY
              <span className="text-accent">/</span>
              RECORD
            </span>
            <span className="font-marker text-sm text-muted-foreground">
              panel admin
            </span>
          </Link>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold">Entrar al panel</h1>
            <p className="text-sm text-muted-foreground">
              Ingresa la contraseña para gestionar el catálogo.
            </p>
            <p className="text-xs text-muted-foreground">
              Demo: la contraseña es <code className="rounded bg-muted px-1 py-0.5">admin</code>
            </p>
          </div>
        </div>

        <LoginForm next={next} />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Acceso privado. La contraseña se configura en{" "}
          <code className="rounded bg-muted px-1 py-0.5">ADMIN_PASSWORD</code>.
        </p>
      </div>
    </div>
  );
}
