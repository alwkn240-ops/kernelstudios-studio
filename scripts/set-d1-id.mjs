import { readFile, writeFile } from "node:fs/promises";

const id = process.env.DATABASE_ID;
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || "")) {
  throw Error("DATABASE_ID must be an existing D1 database UUID.");
}
const path = new URL("../wrangler.studio.jsonc", import.meta.url);
const config = JSON.parse(await readFile(path, "utf8"));
config.d1_databases[0].database_id = id;
await writeFile(path, JSON.stringify(config, null, 2) + "\n");
