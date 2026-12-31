import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

// Lists Public Profiles And Public Community Content For Search Engines.
async function sitemap(origin: string): Promise<Response> {
  const base = (process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"] || "").replace(/\/+$/, "");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_ANON_KEY"] || process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || process.env["VITE_SUPABASE_ANON_KEY"] || "";
  const headers = { apikey: key };
  const urls: { path: string; lastmod?: string }[] = [
    { path: "/" }, { path: "/about" }, { path: "/gallery" }, { path: "/blog" },
    { path: "/questions" }, { path: "/community" }, { path: "/stay-connected" },
    { path: "/help" }, { path: "/legal" }, { path: "/hotboard" },
  ];
  try {
    const [postsResponse, questionsResponse, profilesResponse] = await Promise.all([
      fetch(`${base}/rest/v1/blog_posts?select=slug,updated_at&status=eq.published&order=published_at.desc&limit=5000`, { headers }),
      fetch(`${base}/rest/v1/questions?select=slug,updated_at&order=created_at.desc&limit=5000`, { headers }),
      fetch(`${base}/rest/v1/profiles?select=username,updated_at&username=not.is.null&order=created_at.desc&limit=5000`, { headers }),
    ]);
    if (postsResponse.ok) {
      const posts = await postsResponse.json() as { slug: string; updated_at?: string }[];
      for (const post of posts) urls.push({ path: `/blog/${encodeURIComponent(post.slug)}`, ...(post.updated_at ? { lastmod: post.updated_at } : {}) });
    }
    if (questionsResponse.ok) {
      const questions = await questionsResponse.json() as { slug: string; updated_at?: string }[];
      for (const question of questions) urls.push({ path: `/questions/${encodeURIComponent(question.slug)}`, ...(question.updated_at ? { lastmod: question.updated_at } : {}) });
    }
    if (profilesResponse.ok) {
      const profiles = await profilesResponse.json() as { username: string; updated_at?: string }[];
      for (const profile of profiles) urls.push({ path: `/profile/${encodeURIComponent(profile.username)}`, ...(profile.updated_at ? { lastmod: profile.updated_at } : {}) });
    }
  } catch (error) {
    console.error("Sitemap Content Could Not Be Fully Loaded.", error);
  }
  const xmlEscape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((entry) => `<url><loc>${xmlEscape(origin + entry.path)}</loc>${entry.lastmod ? `<lastmod>${xmlEscape(entry.lastmod)}</lastmod>` : ""}</url>`).join("")}</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300, s-maxage=900" } });
}

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

function addSecurityHeaders(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("X-Permitted-Cross-Domain-Policies", "none");

  const pathname = new URL(request.url).pathname;
  if (pathname === "/auth" || pathname.startsWith("/api/") || pathname === "/notifications") {
    headers.set("Cache-Control", "private, no-store, no-cache, max-age=0, must-revalidate");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/sitemap.xml") return await sitemap(url.origin);
      const handler = await getServerEntry();
      let response = await handler.fetch(request, env, ctx);
      response = await normalizeCatastrophicSsrResponse(response);
      return addSecurityHeaders(response, request);
    } catch (error) {
      console.error(error);
      const response = new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
      return addSecurityHeaders(response, request);
    }
  },
};
