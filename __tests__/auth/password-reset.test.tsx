import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import {
  confirmPasswordReset,
  requestPasswordReset,
} from "@/lib/auth/passwordReset";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

// ADM-00 password recovery on the Auth service.

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeAll(() => {
  process.env.NEXT_PUBLIC_AUTH_API_URL = "https://authapi.example.test";
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(toast.success).mockClear();
  vi.mocked(toast.error).mockClear();
});

function stubFetch(status: number, body: unknown = {}) {
  const fn = vi.fn(
    async () =>
      new Response(status === 204 ? null : JSON.stringify(body), { status })
  );
  vi.stubGlobal("fetch", fn);
  return fn;
}
const callOf = (fn: ReturnType<typeof vi.fn>) => {
  const [url, init] = fn.mock.calls[0] as unknown as [string, RequestInit];
  return { url, init, body: JSON.parse(String(init.body)) };
};

describe("request functions", () => {
  it("reset request goes to the Auth service, not the platform API", async () => {
    const fn = stubFetch(200);
    await requestPasswordReset("  admin@ubuntu.test ");
    const { url, init, body } = callOf(fn);
    expect(url).toBe("https://authapi.example.test/auth/password-reset/");
    expect(init.method).toBe("POST");
    expect(body).toEqual({ email: "admin@ubuntu.test" });
  });

  it("confirm sends uid, token and the new password twice", async () => {
    const fn = stubFetch(200);
    await confirmPasswordReset({
      uid: "MQ",
      token: "abc-123",
      password: "n3w-Password",
      confirm: "n3w-Password",
    });
    const { url, body } = callOf(fn);
    expect(url).toBe(
      "https://authapi.example.test/auth/password-reset/confirm/"
    );
    expect(body).toEqual({
      uid: "MQ",
      token: "abc-123",
      new_password: "n3w-Password",
      confirm_password: "n3w-Password",
    });
  });

  it("5xx, 4xx and network failures all reject — never resolve as success", async () => {
    stubFetch(502, "<html>Bad Gateway</html>");
    await expect(requestPasswordReset("a@b.c")).rejects.toThrow(/unavailable/i);
    stubFetch(400, { email: ["Enter a valid email address."] });
    await expect(requestPasswordReset("x")).rejects.toMatchObject({
      status: 400,
      fields: { email: "Enter a valid email address." },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      })
    );
    await expect(requestPasswordReset("a@b.c")).rejects.toMatchObject({
      status: 0,
    });
  });
});

describe("forgot-password form", () => {
  const submit = async (email: string) => {
    render(<ForgotPasswordForm />);
    await userEvent.type(screen.getByPlaceholderText("you@company.com"), email);
    await userEvent.click(
      screen.getByRole("button", { name: /send reset link/i })
    );
  };

  it("shows a neutral confirmation only after the service accepts", async () => {
    stubFetch(200);
    await submit("admin@ubuntu.test");
    await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1));
    expect(vi.mocked(toast.success).mock.calls[0][0]).toMatch(
      /if an account exists/i
    );
  });

  it("a server error is reported as an error, not 'email sent' (old bug)", async () => {
    stubFetch(500, {});
    await submit("admin@ubuntu.test");
    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("an email validation error appears on the field", async () => {
    stubFetch(400, { email: ["Enter a valid email address."] });
    await submit("bad@x");
    expect(
      await screen.findByText("Enter a valid email address.")
    ).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });
});

describe("reset-password form", () => {
  const fill = async (pw: string, confirm = pw) => {
    await userEvent.type(screen.getByLabelText(/^new password/i), pw);
    await userEvent.type(
      screen.getByLabelText(/confirm new password/i),
      confirm
    );
    await userEvent.click(
      screen.getByRole("button", { name: /reset password/i })
    );
  };

  it("a link without uid or token offers a new link instead of a form", () => {
    render(<ResetPasswordForm uid={null} token="t" />);
    expect(screen.getByRole("alert")).toHaveTextContent(/incomplete/i);
    expect(
      screen.getByRole("link", { name: /request a new reset link/i })
    ).toHaveAttribute("href", "/forgot-password");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("checks length and match locally before sending anything", async () => {
    const fn = stubFetch(200);
    render(<ResetPasswordForm uid="MQ" token="t" />);
    await fill("short");
    expect(
      await screen.findByText(/at least 8 characters/i)
    ).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/^new password/i));
    await userEvent.clear(screen.getByLabelText(/confirm new password/i));
    await fill("longenough1", "different1");
    expect(await screen.findByText(/don't match/i)).toBeInTheDocument();
    expect(fn).not.toHaveBeenCalled();
  });

  it("shows success, with a sign-in link, only after the service accepts", async () => {
    const fn = stubFetch(200);
    render(<ResetPasswordForm uid="MQ" token="tok" />);
    await fill("n3w-Password");
    expect(await screen.findByRole("status")).toHaveTextContent(
      /password has been reset/i
    );
    expect(
      screen.getByRole("link", { name: /go to sign in/i })
    ).toHaveAttribute("href", "/login");
    expect(callOf(fn).body).toMatchObject({ uid: "MQ", token: "tok" });
  });

  it("an expired or used token says so and points to a new link", async () => {
    stubFetch(400, { token: ["Invalid or expired token."] });
    render(<ResetPasswordForm uid="MQ" token="old" />);
    await fill("n3w-Password");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /invalid or expired token\. request a new reset link/i
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("server password rules appear on the password field", async () => {
    stubFetch(400, { new_password: ["This password is too common."] });
    render(<ResetPasswordForm uid="MQ" token="t" />);
    await fill("password123");
    expect(
      await screen.findByText("This password is too common.")
    ).toBeInTheDocument();
  });

  it("the auth service being down is an error, not a success", async () => {
    stubFetch(502, {});
    render(<ResetPasswordForm uid="MQ" token="t" />);
    await fill("n3w-Password");
    expect(await screen.findByRole("alert")).toHaveTextContent(/unavailable/i);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
