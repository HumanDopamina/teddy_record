import { readFile } from "node:fs/promises";
import path from "node:path";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

function uploadsDir() {
  // En Vercel los uploads temporales se guardan en /tmp.
  if (process.env.VERCEL) {
    return path.join("/tmp", "uploads", "productos");
  }
  return path.join(process.cwd(), "public", "uploads", "productos");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  // Seguridad: solo permitimos un nombre de archivo simple.
  if (
    !filename ||
    filename.includes("/") ||
    filename.includes("\\") ||
    filename.includes("..")
  ) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = path.join(uploadsDir(), filename);
  const ext = path.extname(filename).toLowerCase();
  const contentType = CONTENT_TYPES[ext];

  if (!contentType) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const file = await readFile(filePath);
    return new Response(file, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
