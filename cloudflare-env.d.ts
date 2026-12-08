declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    ADMIN_BTC_DIGEST?: string;
    ADMIN_SECOND_DIGEST?: string;
  }
}
