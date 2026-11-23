/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth, { Session } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "next-auth/jwt";
import {
  accessTokenExpiry,
  revokeRefreshToken,
  SESSION_EXPIRED,
} from "@/lib/auth/session";
import {
  extractFintech,
  parseFintechSession,
  toClientFintech,
} from "@/lib/fintech/session";
import type { FintechSession } from "@/lib/fintech/types";

interface CustomUser {
  id: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  username: string;
  country: string;
  role: string;
  company_logo?: string;
  accessTokenExpires: number;
  bulkRegistration: boolean;
  carrierId: string | null;
  /** Linked fintech identity, when the backend returned one. Never blocks login. */
  fintech: FintechSession | null;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 10000
) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "Enter your email",
        },
        password: {
          label: "Password",
          type: "password",
          placeholder: "Enter your password",
        },
      },
      async authorize(credentials): Promise<CustomUser | null> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        try {
          const url = `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/login/`;
          const requestBody = {
            email: credentials.email as string,
            password: credentials.password as string,
          };

          // (debug logs removed)

          const response = await fetchWithTimeout(
            url,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify(requestBody),
            },
            10000
          );
          const data: any = await response.json().catch(() => null);

          if (!response.ok) {
            throw new Error(
              (data && (data.message as string)) || "Invalid login credentials"
            );
          }

          const user: CustomUser = {
            id: data.user.id,
            country: data.user.country,
            email: data.user.email,
            username: data.user.username,
            role: data.user.role,
            accessToken: data.access,
            refreshToken: data.refresh,
            company_logo: data.user.company_logo,
            // From the token's own `exp` (60 minutes on this platform).
            accessTokenExpires: accessTokenExpiry(data.access),
            bulkRegistration: data.user.bulk_registered,
            // Assigned by platform operations; never derived from a company name.
            carrierId: data.user.carrier_id ?? null,
            // SSO provisioned/linked by the backend on login. Parsing is
            // defensive: a missing or broken block leaves `null` and never
            // fails logistics sign-in.
            fintech: parseFintechSession(extractFintech(data)),
          };
          // wsrdyth
          return user;
        } catch (error: unknown) {
          if (error instanceof Error) {
            throw new Error(
              error.message || "Something went wrong during login"
            );
          }

          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({
      token,
      user,
    }: {
      token: JWT;
      user?: any;
      account?: any;
      profile?: any;
      isNewUser?: boolean;
      trigger?: "signIn" | "signUp" | "update";
      session?: any;
    }): Promise<JWT> {
      if (user) {
        // Fresh login - return new token data and clear any errors
        const newToken = {
          ...token,
          accessToken: user.accessToken ?? token.accessToken,
          refreshToken: user.refreshToken ?? token.refreshToken,
          accessTokenExpires:
            user.accessTokenExpires ?? token.accessTokenExpires,
          id: user.id ?? token.id,
          username: user.username ?? token.username,
          country: user.country ?? token.country,
          role: user.role ?? token.role,
          company_logo: user.company_logo ?? token.company_logo,
          error: undefined, // Clear any previous errors
          bulkRegistration: user.bulkRegistration ?? token.bulkRegistration,
          carrierId: user.carrierId ?? null,
          // A fresh login replaces the fintech session outright: if the
          // backend returned no fintech block, stale tokens must not survive.
          fintech: user.fintech ?? null,
        };

        return newToken;
      }

      // Already expired (or otherwise failed): stay that way until a fresh
      // login. There is no refresh endpoint, so nothing is retried.
      if (token.error) return token;

      // The auth service has no token-refresh URL (admin FE guide, ADM-00), so
      // an expired access token ends the session; the client then signs out
      // and returns the user to sign-in. See lib/auth/session.ts.
      if (Date.now() >= Number(token.accessTokenExpires ?? 0)) {
        return { ...token, error: SESSION_EXPIRED };
      }

      return token;
    },

    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT;
    }): Promise<Session> {
      if (token.id) {
        session.user = {
          id: token.id as string,
          country: token.country,
          email: session.user?.email || "",
          username: token.username as string,
          role: token.role as string,
          accessToken: token.accessToken as string,
          refreshToken: "",
          company_logo: token.company_logo as string,
          accessTokenExpires: token.accessTokenExpires as number,
          bulkRegistration: token.bulkRegistration as boolean,
          carrierId: (token.carrierId as string | null | undefined) ?? null,
        };
      }
      // Surface a failed renewal so the client can sign out instead of sending
      // an expired token and rendering 401s as empty data.
      session.error = token.error as string | undefined;

      // Separate from the logistics session: the fintech snapshot travels as
      // its own object, and only its access token reaches the browser.
      session.fintech =
        toClientFintech(token.fintech as FintechSession | null) ?? undefined;

      return session;
    },
  },
  events: {
    // Every sign-out path (menu, 401, expiry, unlinked carrier) goes through
    // NextAuth's signOut, so the refresh token is revoked here, server-side,
    // without ever exposing it to the browser.
    async signOut(message) {
      const token = "token" in message ? message.token : null;
      await revokeRefreshToken(token);
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login", // Optional: custom login page
  },
  secret: process.env.AUTH_SECRET,
});
