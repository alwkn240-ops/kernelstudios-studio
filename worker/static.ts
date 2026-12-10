type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405 });
    }
    const known = path === "/" || path === "/auth" || path === "/auth/" || path === "/aeza/" ||
      /^\/legal\/(privacy|rules|offer)\/$/.test(path) ||
      path === "/favicon.svg" || path === "/reference.webp" || path.startsWith("/assets/");
    if (!known) {
      const response = await env.ASSETS.fetch(new Request(new URL("/404.html", request.url)));
      return new Response(request.method === "HEAD" ? null : response.body, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
    const response = await env.ASSETS.fetch(request);
    if (response.status === 404 || (path.startsWith("/assets/") && !response.headers.get("content-type")?.includes("javascript") && !response.headers.get("content-type")?.includes("css"))) {
      return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });
    }
    const headers = new Headers(response.headers);
    if (path === "/" || path.startsWith("/auth") || path === "/aeza/" || path.startsWith("/legal/") || path.startsWith("/assets/")) {
      headers.set("Cache-Control", "no-store");
    }
    return new Response(request.method === "HEAD" ? null : response.body, {
      status: response.status, statusText: response.statusText, headers,
    });
  },
};
