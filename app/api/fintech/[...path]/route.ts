// Server-side proxy to the UATB Business Onboarding API.
//
// Why a proxy:
// - the bank's API does not need to allow this origin (no CORS surface);
// - the fintech API base URL and any server credentials stay off the client;
// - every call is authenticated with the access token from the user's linked
//   fintech SSO session, never with a logistics token.
//
// The logistics `FINTECH_API_KEY` / `FINTECH_SHARED_SECRET` are the auth
// service's credentials for provisioning. This app does not use them.

import { auth } from "@/auth";
import {
  buildFintechUpstreamUrl,
  isAllowedFintechPath,
  normalizeFintechPath,
} from "@/lib/fintech/proxy";

export const dynamic = "force-dynamic";

type RouteContext = { params: { path: string[] } };

function jsonError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

async function proxy(request: Request, segments: string[]) {
  const path = normalizeFintechPath(`/${(segments ?? []).join("/")}`);

  if (!isAllowedFintechPath(path)) {
    return jsonError(
      404,
      "NOT_FOUND",
      "This wallet endpoint is not available."
    );
  }

  const baseUrl = process.env.FINTECH_API_BASE_URL?.trim();
  if (!baseUrl) {
    return jsonError(
      503,
      "NOT_CONFIGURED",
      "The wallet service is not configured for this environment."
    );
  }

  const session = await auth();
  const fintech = session?.fintech;
  if (!fintech?.linked || !fintech.accessToken) {
    // Mirrors a fintech 401: the client clears its wallet session and asks the
    // user to sign in again, without touching their logistics session.
    return jsonError(
      401,
      "SESSION_EXPIRED",
      "No wallet session. Sign in again to use the wallet."
    );
  }

  const search = new URL(request.url).search;
  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${fintech.accessToken}`,
  };
  if (hasBody) {
    headers["Content-Type"] =
      request.headers.get("content-type") ?? "application/json";
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const upstream = await fetch(
      buildFintechUpstreamUrl(baseUrl, path, search),
      {
        method,
        headers,
        signal: controller.signal,
        body: hasBody ? await request.arrayBuffer() : undefined,
        cache: "no-store",
      }
    );

    if (upstream.status === 204) {
      return new Response(null, { status: 204 });
    }

    const buffer = await upstream.arrayBuffer();
    return new Response(buffer, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    // Never log the request headers here: they carry the bearer token.
    return jsonError(
      502,
      "UNAVAILABLE",
      "Could not reach the wallet service. Please try again."
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: Request, { params }: RouteContext) {
  return proxy(request, params.path);
}

export async function POST(request: Request, { params }: RouteContext) {
  return proxy(request, params.path);
}

export async function PUT(request: Request, { params }: RouteContext) {
  return proxy(request, params.path);
}

export async function PATCH(request: Request, { params }: RouteContext) {
  return proxy(request, params.path);
}

export async function DELETE(request: Request, { params }: RouteContext) {
  return proxy(request, params.path);
}
