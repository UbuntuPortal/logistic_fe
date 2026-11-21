import { auth } from "@/auth"; // Your NextAuth auth() wrapper
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = [
  { path: "/bco", roles: ["beneficial_cargo_owner"] },
  { path: "/ff", roles: ["freight_forwarder"] },
  { path: "/lsp", roles: ["logistics_service_provider"] },
  { path: "/admin", roles: ["admin"] },
  { path: "/carrier", roles: ["carrier"] },
];

function normalizeRole(role?: string) {
  const r = (role || "").toLowerCase();
  if (r === "bco" || r === "beneficial_cargo_owner")
    return "beneficial_cargo_owner";
  if (r === "ff" || r === "freight_forwarder") return "freight_forwarder";
  if (r === "lsp" || r === "logistics_service_provider")
    return "logistics_service_provider";
  // Only the backend role "admin" is an admin (admin FE guide, ADM-00).
  // "ubuntu_admin" is the original design's UI label and is never a backend
  // role; anything else stays as-is and fails the /admin role check.
  if (r === "admin") return "admin";
  if (r === "carrier" || r === "carrier_admin" || r === "carrier_user")
    return "carrier";
  return r;
}

export async function middleware(request: NextRequest) {
  const session = await auth(); // ✅ This line was missing
  const currentPath = request.nextUrl.pathname;

  const route = protectedRoutes.find(({ path }) =>
    currentPath.startsWith(path)
  );

  if (route) {
    // If no session, or it has expired (no refresh endpoint), sign in again
    if (!session || (session as { error?: string }).error) {
      console.log(
        `[Middleware] No session for ${currentPath}, redirecting to /login`
      );
      const signInUrl = new URL("/login", request.url);
      signInUrl.searchParams.set("callbackUrl", currentPath);
      return NextResponse.redirect(signInUrl);
    }

    // If role is not allowed
    const role = normalizeRole(
      // Prefer session.user.role but allow direct role on session for auth() token objects
      (session as any)?.user?.role ?? (session as any)?.role
    );
    if (!route.roles.includes(role)) {
      console.log(
        `[Middleware] Role mismatch for ${currentPath}. User role: ${role}, required: ${route.roles.join(", ")}, redirecting to /login`
      );
      return NextResponse.redirect(new URL("/login", request.url)); // or "/unauthorized"
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/bco/:path*",
    "/ff/:path*",
    "/lsp/:path*",
    "/admin/:path*",
    "/carrier/:path*",
  ],
};
