import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { signIn, signOut } from "next-auth/react";
import { sessionState, setCarrierSession } from "@/test-utils/next-auth-mock";
import LoginPage from "@/app/(auth)/login/page";

// ADM-00 on the login page: route by backend role only, never follow an
// off-site callbackUrl, and clear an expired session instead of looping.

const nav = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  params: new URLSearchParams(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: nav.replace, push: nav.push }),
  useSearchParams: () => nav.params,
  usePathname: () => "/login",
}));
vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const signedInAs = (role: string, error?: string) => {
  setCarrierSession({ role, carrierId: null, ...(error ? { error } : {}) });
};

beforeEach(() => {
  nav.replace.mockClear();
  nav.push.mockClear();
  nav.params = new URLSearchParams();
  vi.mocked(signOut).mockClear();
  vi.mocked(signIn).mockClear();
  sessionState.status = "unauthenticated";
  sessionState.data = null;
});

describe("after sign-in", () => {
  it("sends the backend role admin to /admin", async () => {
    signedInAs("admin");
    render(<LoginPage />);
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/admin"));
  });

  it("does not treat the UI label ubuntu_admin as an admin", async () => {
    signedInAs("ubuntu_admin");
    render(<LoginPage />);
    await new Promise(r => setTimeout(r, 20));
    expect(nav.replace).not.toHaveBeenCalled();
  });

  it("follows an in-app callbackUrl", async () => {
    nav.params = new URLSearchParams({ callbackUrl: "/admin/rates" });
    signedInAs("admin");
    render(<LoginPage />);
    await waitFor(() =>
      expect(nav.replace).toHaveBeenCalledWith("/admin/rates")
    );
  });

  it("ignores an off-site callbackUrl and uses the role's home instead", async () => {
    nav.params = new URLSearchParams({ callbackUrl: "https://evil.test/x" });
    signedInAs("admin");
    render(<LoginPage />);
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/admin"));
    expect(nav.replace).not.toHaveBeenCalledWith(
      expect.stringContaining("evil")
    );
  });

  it("an expired session is cleared (refresh token revoked), not redirected", async () => {
    signedInAs("admin", "AccessTokenExpired");
    render(<LoginPage />);
    await waitFor(() =>
      expect(signOut).toHaveBeenCalledWith({ redirect: false })
    );
    expect(nav.replace).not.toHaveBeenCalled();
  });
});

describe("submitting the form", () => {
  it("never pushes to an off-site callbackUrl", async () => {
    nav.params = new URLSearchParams({ callbackUrl: "//evil.test" });
    render(<LoginPage />);
    await userEvent.type(
      screen.getByPlaceholderText("name@company.com"),
      "admin@ubuntu.test"
    );
    const pw = document.querySelector('input[type="password"]')!;
    await userEvent.type(pw, "correct-horse");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(signIn).toHaveBeenCalled());
    expect(nav.push).not.toHaveBeenCalled();
  });
});
