import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";

if (process.argv[2] !== "--confirm-rotate-both") {
  throw Error("Pass --confirm-rotate-both to invalidate both existing administrator keys.");
}

const names = ["btcreseller", "second-specialist"];
const keys = names.map(() => `ks_admin_${randomBytes(32).toString("hex")}`);
const digests = keys.map((key) => createHash("sha256").update(key).digest("hex"));
const root = new URL("../", import.meta.url);
await mkdir(new URL("outputs/", root), { recursive: true });
await writeFile(new URL("outputs/admin-keys.txt", root),
  `KernelStudios.cc — новые ключи администраторов\nСохраните их в менеджере паролей. Старые ключи больше не работают.\n\n${names.map((name, i) => `${name}: ${keys[i]}`).join("\n")}\n`,
  { mode: 0o600 });
await writeFile(new URL(".dev.vars", root),
  `ADMIN_BTC_DIGEST=${digests[0]}\nADMIN_SECOND_DIGEST=${digests[1]}\n`,
  { mode: 0o600 });

for (const [i, secret] of ["ADMIN_BTC_DIGEST", "ADMIN_SECOND_DIGEST"].entries()) {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath,
      ["node_modules/wrangler/bin/wrangler.js", "secret", "put", secret, "--config", "wrangler.studio.jsonc"],
      { cwd: new URL("../", import.meta.url), stdio: ["pipe", "inherit", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) => code === 0 ? resolve() : reject(Error(`Failed to update ${secret}`)));
    child.stdin.end(digests[i] + "\n");
  });
}
console.log("Both administrator keys were rotated. Read ignored outputs/admin-keys.txt locally.");
