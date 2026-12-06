import { headers } from "next/headers";
import { backendUrl } from "./backend";

/*
 * Server-side client for the FastAPI backend, used by server components.
 * The visitor's cookies (and their address, for fair rate limiting) are passed along so the backend can
 * identify the session. Response shapes are identical to the browser's `/api/*` calls.
 */

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: Record<string, unknown>,
  ) {
    super(typeof data?.error === "string" ? data.error : `API request failed (${status})`);
  }
}

type Options = { method?: string; body?: unknown; session?: boolean };

const FORWARDED = ["x-forwarded-for", "x-real-ip", "x-forwarded-proto", "x-forwarded-host", "user-agent"];

export async function apiRequest<T = Record<string, unknown>>(path: string, opts: Options = {}): Promise<{ ok: boolean; status: number; data: T }> {
  const incoming = await headers();
  const outgoing = new Headers({ accept: "application/json" });
  for (const name of FORWARDED) {
    const value = incoming.get(name);
    if (value) outgoing.set(name, value);
  }
  if (!outgoing.has("x-forwarded-host") && incoming.get("host")) outgoing.set("x-forwarded-host", incoming.get("host")!);
  if (opts.session !== false) {
    const cookie = incoming.get("cookie");
    if (cookie) outgoing.set("cookie", cookie);
  }
  if (opts.body !== undefined) outgoing.set("content-type", "application/json");
  // Marks this as a server-side call from the website (exempt from per-visitor rate limits).
  if (process.env.INTERNAL_API_KEY) outgoing.set("x-internal-key", process.env.INTERNAL_API_KEY);

  let res: Response;
  try {
    res = await fetch(backendUrl(path), {
      method: opts.method ?? (opts.body !== undefined ? "POST" : "GET"),
      headers: outgoing,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      cache: "no-store",
    });
  } catch (error) {
    console.error("[api] backend unreachable:", (error as Error).message);
    return { ok: false, status: 503, data: { error: "Our kitchen systems are offline for a moment. Please try again shortly." } as T };
  }
  const data = (await res.json().catch(() => ({ error: "Something went wrong. Please try again." }))) as T;
  return { ok: res.ok, status: res.status, data };
}

export async function getJson<T>(path: string, opts: Options = {}): Promise<T> {
  const res = await apiRequest<T>(path, opts);
  if (!res.ok) throw new ApiError(res.status, res.data as Record<string, unknown>);
  return res.data;
}
