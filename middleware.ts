import { auth } from "@/auth"; // Your NextAuth wrapper that returns session with user.role
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = [
  { path: "/bco", roles: ["beneficial_cargo_owner"] },
  { path: "/ff", roles: ["freight_forwarder"] },
  { path: "/lsp", roles: ["logistics_service_provider"] },
];

export async function middleware(request: NextRequest) {
  const session = await auth();

  const currentPath = request.nextUrl.pathname;

  // Find route config that matches the current path
  const route = protectedRoutes.find(({ path }) =>
    currentPath.startsWith(path)
  );

  // If route is protected
  if (route) {
    // If no session, redirect to sign-in
    if (!session) {
      const signInUrl = new URL("/login", request.url);
      signInUrl.searchParams.set("callbackUrl", currentPath);
      return NextResponse.redirect(signInUrl);
    }

    // If user role is not allowed
    if (!route.roles.includes(session.user.role)) {
      return NextResponse.redirect(new URL("/login", request.url)); // Or wherever
    }
  }

  // If route not protected or authorized user
  return NextResponse.next();
}

// Optionally define matcher to scope middleware only on protected routes
export const config = {
  matcher: ["/bco/:path*", "/ff/:path*", "/lsp/:path*"],
};
