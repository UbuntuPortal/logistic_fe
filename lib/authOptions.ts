import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import type { AuthOptions } from "next-auth";
import { JWT } from "next-auth/jwt";
import axios, { AxiosError } from "axios";

// Define custom types for better type safety
interface CustomUser {
  id: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  full_name: string;
  role: string;
  accessTokenExpires: number;
}

interface TokenResponse {
  access: string;
  refresh: string;
  user: {
    id: string;
    full_name: string;
  };
  role: string;
}

const REFRESH_TOKEN_ERROR = "RefreshAccessTokenError";
const TOKEN_EXPIRY_TIME = 40 * 60 * 1000; // 25 minutes in milliseconds
const MAX_REFRESH_ATTEMPTS = 2;
const REFRESH_RETRY_DELAY = 500; // milliseconds

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope:
            "openid email profile https://www.googleapis.com/auth/userinfo.profile",
        },
      },
    }),
    CredentialsProvider({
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
          const response = await axios.post<TokenResponse>(
            `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/login/`,
            {
              email: credentials.email,
              password: credentials.password,
            },
            {
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              timeout: 10000, // 10 second timeout
            }
          );

          const { data: user } = response;

          if (response.status === 200 && user.access) {
            return {
              id: user.user.id,
              email: credentials.email,
              accessToken: user.access,
              refreshToken: user.refresh,
              full_name: user.user.full_name,
              role: user.role,
              accessTokenExpires: Date.now() + TOKEN_EXPIRY_TIME,
            };
          }

          throw new Error("Invalid credentials");
        } catch (error) {
          if (error instanceof AxiosError) {
            if (error.response?.status === 401) {
              throw new Error("Invalid credentials");
            }
            if (error.response?.status === 429) {
              throw new Error("Too many attempts. Please try again later");
            }
          }
          console.error("Login error:", error);
          throw new Error("An error occurred during login");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      // Initial sign in
      if (account && user) {
        if (account.provider === "google") {
          token.accessToken = account.access_token;
          // Add additional Google-specific token handling if needed
        } else {
          // Credentials provider
          token.accessToken = user.accessToken;
          token.refreshToken = user.refreshToken;
          token.accessTokenExpires = user.accessTokenExpires;
          token.role = user.role;
          token.user = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
          };
        }
        return token;
      }

      // Return previous token if the access token has not expired
      if (Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // Access token has expired, refresh it
      return await refreshAccessToken(token);
    },
    async session({ session, token }) {
      if (token) {
        if (token.error === REFRESH_TOKEN_ERROR) {
          // Handle the error case - you might want to redirect to login
          throw new Error("RefreshAccessTokenError");
        }

        session.user = {
          id: token.user?.id as string,
          full_name: token.user?.full_name as string,
          email: token.user?.email as string,
        };
        session.accessToken = token.accessToken as string;
        session.refreshToken = token.refreshToken as string;
        session.role = token.role as string;
        session.accessTokenExpires = token.accessTokenExpires as number;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Customize redirect behavior
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return new URL(url, baseUrl).toString();
      return baseUrl;
    },
  },
  pages: {
    signIn: "/auth/login",
    // error: "/auth/error", // Add custom error page
    // signOut: "/auth/signout", // Add custom signout page
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};

async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    for (let attempt = 0; attempt < MAX_REFRESH_ATTEMPTS; attempt++) {
      try {
        const response = await axios.post<TokenResponse>(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/refresh/`,
          { refresh: token.refreshToken },
          {
            headers: {
              "Content-Type": "application/json",
              // Accept: "application/json",
            },
            timeout: 10000,
          }
        );

        const refreshedTokens = response.data;

        if (response.status !== 200) {
          throw new Error("Failed to refresh token");
        }

        return {
          ...token,
          accessToken: refreshedTokens.access,
          accessTokenExpires: Date.now() + TOKEN_EXPIRY_TIME,
          refreshToken: refreshedTokens.refresh ?? token.refreshToken,
        };
      } catch (error) {
        console.log(`Refresh token attempt ${attempt + 1} failed:`, error);
        if (attempt < MAX_REFRESH_ATTEMPTS - 1) {
          await new Promise((resolve) =>
            setTimeout(resolve, REFRESH_RETRY_DELAY)
          );
        }
      }
    }

    console.error("Failed to refresh access token after maximum attempts");
    return {
      ...token,
      error: REFRESH_TOKEN_ERROR,
    };
  } catch (error) {
    console.error("Critical error refreshing access token:", error);
    return {
      ...token,
      error: REFRESH_TOKEN_ERROR,
    };
  }
}
