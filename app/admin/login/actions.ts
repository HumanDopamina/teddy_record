"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { FormState } from "@/lib/admin/action-result";
import {
  createAdminSession,
  destroyAdminSession,
} from "@/lib/admin/auth";

const loginSchema = z.object({
  password: z.string().min(1, "Escribe la contraseña"),
});

function destinoSeguro(next: FormDataEntryValue | null) {
  if (
    typeof next === "string" &&
    next.startsWith("/admin") &&
    !next.startsWith("/admin/login")
  ) {
    return next;
  }

  return "/admin";
}

export async function loginAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!process.env.ADMIN_PASSWORD) {
    return {
      message:
        "Falta configurar ADMIN_PASSWORD en el archivo .env del proyecto.",
    };
  }

  const parsed = loginSchema.safeParse({
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: "Escribe la contraseña del administrador.",
      errors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >,
    };
  }

  if (parsed.data.password !== process.env.ADMIN_PASSWORD) {
    return { message: "Contraseña incorrecta." };
  }

  await createAdminSession();
  redirect(destinoSeguro(formData.get("next")));
}

export async function logoutAction() {
  await destroyAdminSession();
  redirect("/admin/login");
}
