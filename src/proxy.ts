import { NextResponse, type NextRequest } from "next/server";
import { backendUrl } from "@/lib/backend";

/*
 * Runs before every request.
 * - /api/*: forwarded unchanged to the FastAPI backend (this website has no API code of its own). The browser
 *   keeps talking to this site's own domain, so cookies, the security policy and CSRF protection are unchanged.
 * - Pages: issues a per-request nonce and a strict Content-Security-Policy.
 * Static security headers (HSTS, nosniff, etc.) live in next.config.ts.
 */
const dev = process.env.NODE_ENV !== "production";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    const headers = new Headers(request.headers);
    headers.delete("x-internal-key"); // never accept the server-to-server key from a browser
    // Tell the backend which site the browser is on, for its same-origin check and secure cookies.
    if (!headers.has("x-forwarded-host")) headers.set("x-forwarded-host", request.headers.get("host") ?? request.nextUrl.host);
    if (!headers.has("x-forwarded-proto")) headers.set("x-forwarded-proto", request.nextUrl.protocol.replace(":", ""));
    return NextResponse.rewrite(backendUrl(`${pathname}${search}`), { request: { headers } });
  }

  const nonce = btoa(crypto.randomUUID());
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://res.cloudinary.com",
    "media-src 'self' https://res.cloudinary.com",
    "font-src 'self'",
    "connect-src 'self'" + (dev ? " ws: wss:" : ""),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", csp);
  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    { source: "/((?!api/|_next/static|_next/image|images/|videos/|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml).*)", missing: [{ type: "header", key: "next-router-prefetch" }, { type: "header", key: "purpose", value: "prefetch" }] },
  ],
};
