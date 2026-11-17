"use client";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useUserProfileContext } from "@/contexts/UserProfileProvider";

export type LogisticsRole =
  | "cargo_owner"
  | "forwarder"
  | "lsp"
  | "carrier"
  | "ubuntu_admin";

export type LogisticsUser = {
  email: string;
  name: string;
  company: string;
  role: LogisticsRole;
  avatarColor?: string;
};

const ROLE_MAP: Record<string, LogisticsRole> = {
  beneficial_cargo_owner: "cargo_owner",
  freight_forwarder: "forwarder",
  logistics_service_provider: "lsp",
  bco: "cargo_owner",
  ff: "forwarder",
  lsp: "lsp",
  carrier: "carrier",
  ubuntu_admin: "ubuntu_admin",
  admin: "ubuntu_admin",
};

const AVATAR_COLORS = ["#5E4A9B", "#0EA5E9", "#10B981", "#F59E0B", "#EC4899"];

/**
 * Bridges the navigator's `useAuth().user` shape onto the Next.js session +
 * UserProfileProvider stack so ported components work unchanged.
 */
export function useLogisticsUser(): {
  user: LogisticsUser | null;
  ready: boolean;
} {
  const { data: session, status } = useSession();
  const { profile } = useUserProfileContext();
  const pathname = usePathname();

  const sessionUser = session?.user;
  const hasIdentity = Boolean(sessionUser || profile);

  // Path-derived fallback role, used only when neither the session nor the
  // profile carries one. Keep it in step with the sections in
  // `useLogisticsBasePath` so a carrier does not render as a forwarder.
  const pathRole = pathname?.startsWith("/bco")
    ? "beneficial_cargo_owner"
    : pathname?.startsWith("/carrier")
      ? "carrier"
      : pathname?.startsWith("/admin")
        ? "admin"
        : pathname?.startsWith("/lsp")
          ? "logistics_service_provider"
          : "freight_forwarder";

  const rawRole = profile?.role ?? sessionUser?.role ?? pathRole;
  const role = ROLE_MAP[String(rawRole ?? "").toLowerCase()] ?? "cargo_owner";

  const email =
    profile?.email || sessionUser?.email || sessionUser?.username || "";
  const name =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    sessionUser?.name ||
    email.split("@")[0] ||
    "Guest";
  const company = profile?.company_name || "";

  let hash = 0;
  for (let i = 0; i < email.length; i++)
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;

  const user: LogisticsUser | null = hasIdentity
    ? {
        email,
        name,
        company,
        role,
        avatarColor: AVATAR_COLORS[hash % AVATAR_COLORS.length],
      }
    : null;

  return { user, ready: status !== "loading" };
}
