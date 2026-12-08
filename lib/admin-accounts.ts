import { env } from "cloudflare:workers";

// Digests are Worker secrets, never delivered to the browser or committed.
export function adminAccounts() {
  return [
    { digest: env.ADMIN_BTC_DIGEST, name: "btcreseller", title: "Технический специалист" },
    { digest: env.ADMIN_SECOND_DIGEST, name: "Новый специалист", title: "Технический специалист" },
  ].filter((account): account is { digest: string; name: string; title: string } =>
    typeof account.digest === "string" && /^[a-f0-9]{64}$/.test(account.digest));
}
