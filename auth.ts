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
}

// Helper to refresh token
async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const response = await fetch(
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
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP ${response.status}: Failed to refresh token`
      );
    }

    const data = await response.json();

    // Update token with new access token and expiration
    return {
      ...token,
      accessToken: data.access,
      accessTokenExpires: Date.now() + (data.expires_in || 3600) * 1000, // Default to 1 hour if expires_in not provided
    };
  } catch (error) {
    // Return token with error to trigger re-authentication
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

          const response = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(requestBody),
          });

          // Read response as text and try to parse JSON once so we can log it regardless
          const responseText = await response.text();
          let data: any = null;
          try {
            data = responseText ? JSON.parse(responseText) : null;
          } catch (parseErr) {
            data = responseText;
          }

          // (debug logs removed)

          if (!response.ok) {
            const errorData = data;
            throw new Error(errorData?.message || "Invalid login credentials");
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
            accessTokenExpires: Date.now() + data.expires_in * 1000,
          };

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
      // Always populate session if we have token data, regardless of errors
      // Only check for critical missing data
      if (token.id) {
        session.user = {
          id: token.id as string,
          country: token.country,
          email: session.user?.email || "",
          username: token.username as string,
          role: token.role as string,
          accessToken: token.accessToken as string,
          refreshToken: token.refreshToken as string,
          company_logo: token.company_logo as string,
          accessTokenExpires: token.accessTokenExpires as number,
        };
      } else {
      }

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
