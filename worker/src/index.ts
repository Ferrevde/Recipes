import { jsonError } from "./utils/http";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  GEMINI_API_KEY?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
}

const ALLOWED_ORIGINS = new Set([
  "https://recipes.ferquilex.be",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function applyCors(request: Request, response: Response): Response {
  const origin = request.headers.get("Origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return response;
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");
  headers.set("Vary", "Origin");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return applyCors(
        request,
        new Response(null, {
          headers: {
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          },
        }),
      );
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");

    try {
      // API routes - order matters, more specific first
      if (path.startsWith("/api/auth/")) {
        const { handleAuthRequest } = await import("./routes/auth");
        return applyCors(request, await handleAuthRequest(request, env));
      }
      if (path.startsWith("/api/account/")) {
        const { handleAccountRequest } = await import("./routes/account");
        return applyCors(request, await handleAccountRequest(request, env));
      }
      if (path.startsWith("/api/admin/")) {
        const { handleAdminRequest } = await import("./routes/admin");
        return applyCors(request, await handleAdminRequest(request, env));
      }
      if (path === "/api/week-menu" || path.startsWith("/api/week-menu/")) {
        const { handleWeekMenuRequest } = await import("./routes/week-menu");
        return applyCors(request, await handleWeekMenuRequest(request, env));
      }
      if (
        path.startsWith("/api/recipes") ||
        path.startsWith("/api/admin/recipes")
      ) {
        const { handleRecipesRequest } = await import("./routes/recipes");
        return applyCors(request, await handleRecipesRequest(request, env));
      }

      // Serve frontend assets for everything else
      if (request.method === "GET" || request.method === "HEAD") {
        return env.ASSETS.fetch(request);
      }

      return jsonError("Niet gevonden.", 404);
    } catch (error) {
      console.error(error);
      return jsonError(
        "De receptenservice is tijdelijk niet beschikbaar.",
        500,
      );
    }
  },
};
