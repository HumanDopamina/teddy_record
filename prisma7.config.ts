import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Fallback para que `prisma generate` (postinstall) funcione sin .env.
    url: process.env["DATABASE_URL"] ?? "file:./dev.db",
  },
});
