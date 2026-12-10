import { POST } from "../app/api/studio/route";

const allowedOrigins = new Set([
  "https://studio.sonicwave.fun",
  "https://kernelstudios-studio.kernelstudioscc.workers.dev",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
]);

export default {
  async fetch(request: Request): Promise<Response> {
    const origin = request.headers.get("Origin");
    if (origin && !allowedOrigins.has(origin)) return Response.json({ error: "Origin forbidden" }, { status: 403 });
    const headers = new Headers({
      "Cache-Control": "no-store",
      "Vary": "Origin",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    if (origin) {
      headers.set("Access-Control-Allow-Origin", origin);
      headers.set("Access-Control-Allow-Credentials", "true");
    }
    const url = new URL(request.url);
    if (url.pathname !== "/api/studio") return Response.json({ error: "Not found" }, { status: 404, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers });
    try {
      const response = await POST(request);
      for (const [key, value] of headers) response.headers.set(key, value);
      return response;
    } catch (error) {
      console.error("Studio API error", error instanceof Error ? error.name : "unknown");
      return Response.json({ error: "Internal server error" }, { status: 500, headers });
    }
  },
};
