import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      role: string;
      country: string;
      accessToken: string;
      refreshToken: string;
      accessTokenExpires: number;
      company_logo?: string;
      bulkRegistration: boolean;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id: string;
    username: string;
    role: string;
    accessToken: string;
    country: string;
    refreshToken: string;
    accessTokenExpires: number;
    bulkRegistration: boolean;
    company_logo?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    role: string;
    country: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    error?: string;
    company_logo?: string;
    bulkRegistration: boolean;
  }
}
