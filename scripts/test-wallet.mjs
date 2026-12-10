import { readFile } from "node:fs/promises";

const base = process.env.STUDIO_TEST_API_URL;
if (!base || !/^https?:\/\/[^/]+$/.test(base)) {
  throw Error("Set STUDIO_TEST_API_URL to the intended API origin (no trailing slash).");
}
const source = await readFile(new URL("../outputs/admin-keys.txt", import.meta.url), "utf8");
const keys = Object.fromEntries([...source.matchAll(/^(btcreseller|second-specialist): (ks_admin_[a-f0-9]{64})$/gm)]
  .map(([, name, key]) => [name, key]));
if (!keys.btcreseller || !keys["second-specialist"]) throw Error("Administrator test keys are unavailable.");

async function call(action, data = {}, cookie = "") {
  const response = await fetch(`${base}/api/studio`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://kernelstudios-studio.kernelstudioscc.workers.dev",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify({ action, ...data }),
  });
  return { status: response.status, body: await response.json(), cookie: response.headers.get("set-cookie")?.split(";")[0] };
}
function assert(condition, message) {
  if (!condition) throw Error(message);
}
const client = await call("register", { name: `QA wallet ${new Date().toISOString().slice(0, 10)}` });
assert(client.status === 200 && client.cookie, "Client registration/session failed");
const btc = await call("login", { key: keys.btcreseller });
const second = await call("login", { key: keys["second-specialist"] });
assert(btc.status === 200 && btc.cookie && second.status === 200 && second.cookie, "Administrator login failed");
const clientList = await call("list", {}, client.cookie);
const recipient = clientList.body.workspace;
// List returns only a short workspace ID; the full digest is available to managers.
const btcWallet = await call("wallet", {}, btc.cookie);
const target = btcWallet.body.clients.find((account) => account.name.startsWith("QA wallet ") && account.id.startsWith(recipient));
assert(target && btcWallet.body.canCredit && btcWallet.body.canDebit, "Recipient/manager permissions missing");
const userId = target.id;
const ownOnly = await call("wallet", { recipient: userId }, client.cookie);
assert(ownOnly.status === 403, "Client was allowed to query another account's wallet");
const creditDenied = await call("credit", { recipient: userId, amount: 100, note: "QA", requestId: crypto.randomUUID() }, second.cookie);
assert(creditDenied.status === 403, "Second manager was allowed to credit");
const clientDebit = await call("debit", { recipient: userId, amount: 1, note: "QA", requestId: crypto.randomUUID() }, client.cookie);
assert(clientDebit.status === 403, "Client was allowed to debit");
const insufficient = await call("debit", { recipient: userId, amount: 1, note: "QA", requestId: crypto.randomUUID() }, second.cookie);
assert(insufficient.status === 409, "Empty wallet was debited");
const creditId = crypto.randomUUID();
assert((await call("credit", { recipient: userId, amount: 100, note: "QA credit", requestId: creditId }, btc.cookie)).status === 200, "Credit failed");
assert((await call("credit", { recipient: userId, amount: 100, note: "QA credit", requestId: creditId }, btc.cookie)).status === 200, "Credit repeat failed");
const view = await call("wallet", { recipient: userId }, second.cookie);
assert(view.status === 200 && view.body.balance === 100 && view.body.canDebit && !view.body.canCredit, "Second manager cannot inspect wallet / repeated credit");
const debitId = crypto.randomUUID();
assert((await call("debit", { recipient: userId, amount: 35, note: "QA debit", requestId: debitId }, second.cookie)).status === 200, "Debit failed");
assert((await call("debit", { recipient: userId, amount: 35, note: "QA debit", requestId: debitId }, second.cookie)).status === 200, "Debit repeat failed");
assert((await call("debit", { recipient: userId, amount: 100, note: "QA insufficient", requestId: crypto.randomUUID() }, btc.cookie)).status === 409, "Negative balance allowed");
const final = await call("wallet", {}, client.cookie);
assert(final.status === 200 && final.body.balance === 65 && final.body.history.length === 2
  && final.body.history.some((entry) => entry.amount === -35), "Balance/history mismatch");
console.log("Wallet OK: both managers can inspect/debit, only btcreseller credits, client isolated, no overdraft, replay safe.");
