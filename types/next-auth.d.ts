import { DefaultSession, DefaultUser } from "next-auth";
import type { ClientFintechSession, FintechSession } from "@/lib/fintech/types";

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
      /** Platform-assigned carrier link. `null` for non-carriers and unlinked carriers. */
      carrierId: string | null;
    } & DefaultSession["user"];
    /** Set when the access token could not be renewed; the client must sign out. */
    error?: string;
    /** Fintech SSO state, kept separate from the logistics session. */
    fintech?: ClientFintechSession;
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
    carrierId: string | null;
    fintech?: FintechSession | null;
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
    carrierId?: string | null;
    fintech?: FintechSession | null;
  }
}
