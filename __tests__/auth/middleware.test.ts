// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

// ADM-00: only a session whose backend role is exactly "admin" reaches /admin,
// and an expired session (no refresh endpoint) is sent to sign in.

const state = vi.hoisted(() => ({ session: null as unknown }));
vi.mock("@/auth", () => ({ auth: vi.fn(async () => state.session) }));

const go = async (path: string) => {
  const res = await middleware(new NextRequest(`https://app.test${path}`));
  return res.headers.get("location");
};
const as = (role: string, extra: object = {}) => {
  state.session = { user: { role }, ...extra };
};

beforeEach(() => {
  state.session = null;
  vi.spyOn(console, "log").mockImplementation(() => {});
});

describe("admin route gate", () => {
  it("lets the backend role admin in", async () => {
    as("admin");
    expect(await go("/admin/rates")).toBeNull();
  });

  it.each(["ubuntu_admin", "super_admin", "carrier", "freight_forwarder", ""])(
    "turns away role %j",
    async role => {
      as(role);
      expect(await go("/admin")).toBe("https://app.test/login");
    }
  );

  it("no session goes to sign-in with the page to return to", async () => {
    expect(await go("/admin/bookings")).toBe(
      "https://app.test/login?callbackUrl=%2Fadmin%2Fbookings"
    );
  });

  it("an expired session goes to sign-in, even with the right role", async () => {
    as("admin", { error: "AccessTokenExpired" });
    expect(await go("/admin")).toBe(
      "https://app.test/login?callbackUrl=%2Fadmin"
    );
  });

  it("other roles still reach their own areas", async () => {
    as("carrier");
    expect(await go("/carrier/vessels")).toBeNull();
    as("beneficial_cargo_owner");
    expect(await go("/bco")).toBeNull();
  });
});
