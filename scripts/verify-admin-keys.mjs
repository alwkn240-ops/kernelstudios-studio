import { readFile } from "node:fs/promises";

const file = await readFile(new URL("../outputs/admin-keys.txt", import.meta.url), "utf8");
const keys = [...file.matchAll(/^(btcreseller|second-specialist): (ks_admin_[a-f0-9]{64})$/gm)];
if (keys.length !== 2) throw Error("Missing administrator key file.");
const api = "https://kernelstudios-api.kernelstudioscc.workers.dev/api/studio";
for (const [index, match] of keys.entries()) {
  const login = await fetch(api, {
    method: "POST",
    headers: { "content-type": "application/json", Origin: "https://kernelstudios-studio.kernelstudioscc.workers.dev" },
    body: JSON.stringify({ action: "login", key: match[2] }),
  });
  if (!login.ok) throw Error(`${match[1]} login failed: ${login.status}`);
  const cookie = login.headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw Error(`${match[1]} session cookie missing`);
  const list = await fetch(api, {
    method: "POST",
    headers: { "content-type": "application/json", Origin: "https://kernelstudios-studio.kernelstudioscc.workers.dev", Cookie: cookie },
    body: JSON.stringify({ action: "list" }),
  });
  const user = await list.json();
  if (!list.ok || !user.manager || user.aezaTheme !== (index === 0) || user.name !== (index === 0 ? "btcreseller" : "Новый специалист")) {
    throw Error(`${match[1]} session/role mismatch: ${list.status}`);
  }
  const wallet = await fetch(api, {
    method: "POST",
    headers: { "content-type": "application/json", Origin: "https://kernelstudios-studio.kernelstudioscc.workers.dev", Cookie: cookie },
    body: JSON.stringify({ action: "wallet" }),
  });
  const data = await wallet.json();
  if (!wallet.ok || data.canCredit !== (index === 0)) throw Error(`${match[1]} credit permission mismatch`);
  console.log(`${match[1]}: login, persistent cookie, role and credit permission OK`);
}
