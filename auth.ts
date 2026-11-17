/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth, { Session } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "next-auth/jwt";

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

// Helper to refresh token
async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const response = await fetchWithTimeout(
      `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/refresh/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          refresh: token.refreshToken,
        }),
      },
      10000
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP ${response.status}: Failed to refresh token`
      );
    }

    const data = await response.json();

    const newRefreshToken =
      (data && (data.refresh as string)) || (token.refreshToken as string);
    const expiresInSeconds =
      data?.expires_in ?? data?.access_expires_in ?? 3600;

    return {
      ...token,
      accessToken: data.access as string,
      refreshToken: newRefreshToken,
      accessTokenExpires: Date.now() + expiresInSeconds * 1000,
    };
  } catch {
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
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
            accessTokenExpires: Date.now() + 60 * 60 * 1000, // 1 hour
            bulkRegistration: data.user.bulk_registered,
            // Assigned by platform operations; never derived from a company name.
            carrierId: data.user.carrier_id ?? null,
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
        };

        return newToken;
      }

      // If there was a previous refresh error, don't attempt to refresh again
      if (token.error === "RefreshAccessTokenError") {
        return token;
      }

      // If token hasn't expired, return it as-is
      if (Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // Only attempt refresh if we have a refresh token
      if (!token.refreshToken) {
        return {
          ...token,
          error: "NoRefreshToken",
        };
      }

      // Token has expired, attempt to refresh it

      return await refreshAccessToken(token);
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

      return session;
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
