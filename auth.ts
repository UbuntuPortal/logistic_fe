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
    console.error("Refresh token error:", error);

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
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/login/`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
              }),
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Invalid login credentials");
          }

          const data = await response.json();

          const user: CustomUser = {
            id: data.user.id,
            country: data.user.country,
            email: data.user.email,
            username: data.user.username,
            role: data.user.role,
            accessToken: data.access,
            refreshToken: data.refresh,
            accessTokenExpires: Date.now() + data.expires_in * 1000,
          };

          return user;
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error("Login error:", error);
            throw new Error(
              error.message || "Something went wrong during login"
            );
          }

          return null;
        }
      },
    }),
  ],

  trustHost: process.env.NEXTAUTH_TRUST_HOST! === "true",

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
        console.log("JWT callback - fresh login for user:", user.id);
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
          error: undefined, // Clear any previous errors
        };
        console.log("JWT callback - new token created with id:", newToken.id);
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
      console.log("Access token expired, attempting refresh...");
      return await refreshAccessToken(token);
    },

    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT;
    }): Promise<Session> {
      console.log("Session callback - token error:", token.error);
      console.log("Session callback - token id:", token.id);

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
          accessTokenExpires: token.accessTokenExpires as number,
        };
        console.log("Session callback - user populated:", session.user.id);
      } else {
        console.log("Session callback - user NOT populated due to missing id");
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
  secret: process.env.NEXTAUTH_SECRET,
});
