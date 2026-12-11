import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

const demoDb = path.resolve("prisma/demo.db");

for (const suffix of ["", "-journal", "-shm", "-wal"]) {
  rmSync(`${demoDb}${suffix}`, { force: true });
}

const env = {
  ...process.env,
  // La DB demo se genera en prisma/demo.db para empaquetarla con el deploy.
  DATABASE_URL: "file:./prisma/demo.db",
};

execSync("pnpm exec prisma generate --config prisma7.config.ts", {
  stdio: "inherit",
  env,
});

execSync("pnpm exec prisma migrate deploy --config prisma7.config.ts", {
  stdio: "inherit",
  env,
});

execSync("pnpm exec tsx prisma/seed.ts", {
  stdio: "inherit",
  env,
});

console.log("Demo DB lista en prisma/demo.db");
