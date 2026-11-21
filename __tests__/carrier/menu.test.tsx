import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { vi } from "vitest";
import { carrierMenuItems } from "@/components/logistics/carrier/carrierMenu";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";

// The carrier sidebar follows the original carrier portal's wording and order,
// inside the app's shared sidebar shell.

vi.mock("next/navigation", () => ({
  usePathname: () => "/carrier",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("carrier menu", () => {
  it("uses the original portal's labels and order", () => {
    expect(carrierMenuItems().map(m => [m.name, m.href])).toEqual([
      ["Dashboard", "/carrier"],
      ["My Vessels", "/carrier/vessels"],
      ["My Schedules", "/carrier/schedules"],
      ["Submit Rates", "/carrier/rates"],
      ["Bookings Received", "/carrier/bookings"],
      ["Notifications", "/carrier/notifications"],
      ["Support", "/carrier/support"],
    ]);
  });

  it("never links the unbuilt integration screen", () => {
    expect(carrierMenuItems().some(m => m.href?.includes("integration"))).toBe(
      false
    );
  });

  it("badges Bookings Received with the number awaiting a response", () => {
    const bookings = carrierMenuItems(4).find(
      m => m.name === "Bookings Received"
    );
    expect(bookings?.badge).toBe(4);
    expect(carrierMenuItems(250).find(m => m.badge)?.badge).toBe("99+");
    // Only that item carries a badge.
    expect(carrierMenuItems(4).filter(m => m.badge !== undefined)).toHaveLength(
      1
    );
  });

  it("zero awaiting renders no badge — not a stray '0' in the shared sidebar", () => {
    render(
      <Sidebar
        isOpen
        toggleSidebar={() => {}}
        menuItems={carrierMenuItems(0)}
      />
    );
    const link = screen.getByRole("link", { name: /bookings received/i });
    expect(link.textContent?.trim()).toBe("Bookings Received");
  });

  it("a non-zero count shows in the shared sidebar", () => {
    render(
      <Sidebar
        isOpen
        toggleSidebar={() => {}}
        menuItems={carrierMenuItems(3)}
      />
    );
    const link = screen.getByRole("link", { name: /bookings received/i });
    expect(within(link).getByText("3")).toBeInTheDocument();
  });
});
