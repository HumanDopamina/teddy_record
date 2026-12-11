import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifySessionToken,
} from "./session-token";

export async function createAdminSession() {
  const token = await createSessionToken();
  const cookieStore = await cookies();

  cookieStore.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function isAdminAuthenticated() {
  // La verificación firma/expira el token con `Date.now()`. Sin salir del
  // prerender, Cache Components ejecuta esa lectura durante el build y falla
  // con "encountered the unstable value Date.now()". `io()` lo resuelve en
  // request time (y de inmediato dentro de una Server Action).
  await io();

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  return verifySessionToken(token);
}

/**
 * Se llama en cada pantalla y en cada Server Action. El proxy es la primera
 * barrera, pero las acciones también deben autorizarse a sí mismas.
 */
export async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }
}
