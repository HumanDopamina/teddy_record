import "server-only";

import path from "node:path";
import { mkdir, rm, writeFile } from "node:fs/promises";

const EXTENSIONES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const TAMANO_MAXIMO = 5 * 1024 * 1024;
const UPLOAD_PREFIX = "/uploads/productos/";
const DEMO_UPLOAD_PREFIX = "/api/uploads/productos/";

export class UploadError extends Error {}

function esVercel() {
  return !!process.env.VERCEL;
}

function carpetaUploads() {
  // En Vercel el proyecto es read-only; usamos /tmp para uploads temporales.
  if (esVercel()) {
    return path.join("/tmp", "uploads", "productos");
  }
  return path.join(process.cwd(), "public", "uploads", "productos");
}

function nombreSeguro(slug: string) {
  const base = slug
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return base || "producto";
}

function urlPublica(filename: string) {
  return `${esVercel() ? DEMO_UPLOAD_PREFIX : UPLOAD_PREFIX}${filename}`;
}

export async function guardarImagen(file: File, slug: string) {
  const extension = EXTENSIONES[file.type];

  if (!extension) {
    throw new UploadError(
      "Formato no permitido. Usa JPG, PNG, WEBP, AVIF o GIF.",
    );
  }

  if (file.size > TAMANO_MAXIMO) {
    throw new UploadError("La imagen supera el límite de 5 MB.");
  }

  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const filename = `${nombreSeguro(slug)}-${unique}.${extension}`;
  const directory = carpetaUploads();

  await mkdir(directory, { recursive: true });
  await writeFile(
    path.join(directory, filename),
    Buffer.from(await file.arrayBuffer()),
  );

  return urlPublica(filename);
}

export async function eliminarImagen(publicPath: string) {
  const prefix = publicPath.startsWith(DEMO_UPLOAD_PREFIX)
    ? DEMO_UPLOAD_PREFIX
    : publicPath.startsWith(UPLOAD_PREFIX)
      ? UPLOAD_PREFIX
      : null;

  if (!prefix) {
    return;
  }

  const relative = publicPath
    .replace(prefix, "")
    .split("/")
    .filter(Boolean);

  // Solo permitimos un nombre de archivo plano (sin subdirectorios).
  if (relative.length !== 1) {
    return;
  }

  const directory = prefix === DEMO_UPLOAD_PREFIX
    ? path.join("/tmp", "uploads", "productos")
    : path.join(process.cwd(), "public", "uploads", "productos");

  await rm(path.join(directory, relative[0]), { force: true });
}
