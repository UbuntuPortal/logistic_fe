import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import SupportPage, {
  supportMailto,
} from "@/components/logistics/support/SupportPage";
import AdminSupport from "@/app/(dashboard)/admin/support/page";
import { SUPPORT } from "@/lib/logistics/constants";

// Phase 0: there is no support-ticket API, so nothing may claim a ticket was
// created (admin FE guide §04). Used by every role's Support page.

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("support page (all roles)", () => {
  it("says up front that in-app tickets are unavailable", () => {
    render(<SupportPage />);
    expect(
      screen.getByText(/in-app support tickets aren't available yet/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /submit ticket/i })
    ).not.toBeInTheDocument();
  });

  it("hands the message to the email app and never toasts a fake ticket", async () => {
    const assign = vi.fn();
    const original = window.location;
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        ...original,
        set href(v: string) {
          assign(v);
        },
      },
    });
    render(<SupportPage />);
    await userEvent.type(screen.getByLabelText("Subject"), "Booking B-1 & VGM");
    await userEvent.type(screen.getByLabelText("Message"), "Line 1\nLine 2");
    await userEvent.click(
      screen.getByRole("button", { name: /open in email/i })
    );
    expect(assign).toHaveBeenCalledWith(
      supportMailto("Booking B-1 & VGM", "Line 1\nLine 2")
    );
    expect(toast.success).not.toHaveBeenCalled();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: original,
    });
  });

  it("the mailto link encodes subject and body", () => {
    expect(supportMailto("A & B?", "x=1\ny")).toBe(
      `mailto:${SUPPORT.email}?subject=A%20%26%20B%3F&body=x%3D1%0Ay`
    );
  });
});

describe("admin support inbox", () => {
  it("is clearly unavailable, with no form or seeded tickets", () => {
    const { container } = render(<AdminSupport />);
    expect(screen.getByText("Support Inbox")).toBeInTheDocument();
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
    expect(screen.getByText(/needs a ticket api/i)).toBeInTheDocument();
    expect(screen.getByText(/Admin \/ Support/)).toBeInTheDocument();
    expect(container.querySelector("form")).toBeNull();
  });
});
