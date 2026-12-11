import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";

function resolveDatabaseUrl() {
  // En Vercel el filesystem del proyecto es read-only. Copiamos una DB base
  // (seedada) a /tmp para permitir escrituras temporales en la demo.
  if (process.env.VERCEL) {
    const tmpDb = path.join("/tmp", "demo.db");
    if (!existsSync(tmpDb)) {
      const seedDb = path.join(process.cwd(), "prisma", "demo.db");
      copyFileSync(seedDb, tmpDb);
    }
    return `file:${tmpDb}`;
  }

  return process.env.DATABASE_URL ?? "file:./dev.db";
}

const createPrismaClient = () => {
  const adapter = new PrismaBetterSqlite3({
    url: resolveDatabaseUrl(),
  });

  return new PrismaClient({ adapter });
};

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
