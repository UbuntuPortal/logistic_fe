import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { signOut } from "next-auth/react";
import {
  makeQueryClient,
  mockApi,
  PORTS,
  renderCarrier,
  scheduleDto,
  SeedPorts,
  vesselDto,
} from "@/test-utils/carrier";
import { sessionState, setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierVessels from "@/components/logistics/carrier/CarrierVessels";
import CarrierSchedules from "@/components/logistics/carrier/CarrierSchedules";
import { carrierKeys } from "@/lib/logistics/carrier/queries";

// Cross-cutting behaviour of the vessel and schedule screens: identity,
// session expiry, cache coherence between the two screens, double submits,
// and tolerance of server values the UI did not anticipate.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => {
  setCarrierSession();
  vi.mocked(signOut).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

/** A reply that resolves only when the test says so. */
function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>(r => (resolve = r));
  return { promise, resolve };
}

describe("identity and session", () => {
  it("makes no request while the account has no carrier_id", async () => {
    setCarrierSession({ carrierId: null });
    const api = mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "GET /logistics/schedules/": { body: [scheduleDto()] },
    });
    renderCarrier(
      <>
        <CarrierVessels />
        <CarrierSchedules />
      </>
    );
    // Give any stray query a chance to fire.
    await act(() => new Promise(r => setTimeout(r, 50)));
    expect(api.calls).toHaveLength(0);
  });

  it("makes no request while the session is still loading", async () => {
    sessionState.status = "loading";
    sessionState.data = null;
    const api = mockApi({ "GET /logistics/vessels/": { body: [] } });
    renderCarrier(<CarrierVessels />);
    await act(() => new Promise(r => setTimeout(r, 50)));
    expect(api.calls).toHaveLength(0);
  });

  it("an expired session (401) sends the carrier to sign in, back to this page", async () => {
    window.history.pushState({}, "", "/carrier/vessels");
    mockApi({
      "GET /logistics/vessels/": { status: 401, body: { detail: "expired" } },
    });
    renderCarrier(<CarrierVessels />);
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
    expect(signOut).toHaveBeenCalledWith({
      callbackUrl: `/login?callbackUrl=${encodeURIComponent("/carrier/vessels")}`,
    });
    // A 401 is not retried: the answer will not change.
    expect(screen.queryByText("Ubuntu Mariner")).not.toBeInTheDocument();
  });
});

describe("cache coherence between the screens", () => {
  it("adding a vessel refreshes the schedules list too (it shows vessel names)", async () => {
    const client = makeQueryClient();
    const api = mockApi({
      "GET /logistics/vessels/": { body: [] },
      "GET /logistics/schedules/": { body: [scheduleDto()] },
      "POST /logistics/vessels/": { status: 201, body: vesselDto() },
    });
    renderCarrier(
      <>
        <CarrierSchedules />
        <CarrierVessels />
      </>,
      client
    );
    await screen.findByText("Lagos → Rotterdam");
    expect(api.callsTo("GET", "/logistics/schedules/")).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: /add vessel/i }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText(/vessel name/i),
      "Ubuntu Mariner"
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: /add vessel/i })
    );
    await waitFor(() =>
      expect(api.callsTo("GET", "/logistics/schedules/")).toHaveLength(2)
    );
  });

  it("deactivating a vessel removes it from the schedule form's choices", async () => {
    const client = makeQueryClient();
    mockApi({
      "GET /logistics/vessels/": [
        { body: [vesselDto()] },
        { body: [vesselDto({ is_active: false })] },
      ],
      "GET /logistics/schedules/": { body: [] },
      "DELETE /logistics/vessels/V-1/": { status: 204 },
    });
    renderCarrier(
      <>
        <SeedPorts ports={PORTS} />
        <CarrierVessels />
        <CarrierSchedules />
      </>,
      client
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Deactivate Ubuntu Mariner" })
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: /^deactivate$/i,
      })
    );
    await screen.findByText("Inactive");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );

    await userEvent.click(
      screen.getByRole("button", { name: /submit schedule/i })
    );
    const dialog = await screen.findByRole("dialog");
    expect(
      await within(dialog).findByRole("link", { name: /add a vessel/i })
    ).toBeInTheDocument();
    expect(
      within(within(dialog).getByLabelText(/^vessel/i)).queryByRole("option", {
        name: "Ubuntu Mariner",
      })
    ).not.toBeInTheDocument();
  });

  it("submitting a schedule refreshes notifications (the server emits the event)", async () => {
    const client = makeQueryClient();
    const spy = vi.spyOn(client, "invalidateQueries");
    mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "GET /logistics/schedules/": { body: [] },
      "POST /logistics/schedules/": { status: 201, body: scheduleDto() },
    });
    renderCarrier(
      <>
        <SeedPorts ports={PORTS} />
        <CarrierSchedules />
      </>,
      client
    );
    await userEvent.click(
      await screen.findByRole("button", { name: /submit schedule/i })
    );
    const dialog = await screen.findByRole("dialog");
    await within(within(dialog).getByLabelText(/^vessel/i)).findByRole(
      "option",
      { name: "Ubuntu Mariner" }
    );
    await userEvent.selectOptions(
      within(dialog).getByLabelText(/^vessel/i),
      "V-1"
    );
    await userEvent.selectOptions(
      within(dialog).getByLabelText(/port of loading/i),
      "NGLOS"
    );
    await userEvent.selectOptions(
      within(dialog).getByLabelText(/port of discharge/i),
      "NLRTM"
    );
    await userEvent.type(within(dialog).getByLabelText(/^etd/i), "2027-01-10");
    await userEvent.type(within(dialog).getByLabelText(/^eta/i), "2027-02-05");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /submit for approval/i })
    );
    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith({
        queryKey: carrierKeys.notifications,
      })
    );
    expect(spy).toHaveBeenCalledWith({ queryKey: carrierKeys.schedules });
  });
});

describe("double submits", () => {
  it("a vessel cannot be added twice while the first request is in flight", async () => {
    const reply = deferred<{ status: number; body: unknown }>();
    const api = mockApi({
      "GET /logistics/vessels/": { body: [] },
      "POST /logistics/vessels/": [() => reply.promise],
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: /add vessel/i })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/vessel name/i), "Once");
    const submit = within(dialog).getByRole("button", { name: /add vessel/i });
    await userEvent.click(submit);
    const saving = await within(dialog).findByRole("button", {
      name: /saving/i,
    });
    expect(saving).toBeDisabled();
    await userEvent.click(saving);
    expect(api.callsTo("POST", "/logistics/vessels/")).toHaveLength(1);
    // Escape does not dismiss a dialog mid-save.
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    reply.resolve({ status: 201, body: vesselDto({ name: "Once" }) });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
  });

  it("a deactivation cannot be sent twice", async () => {
    const reply = deferred<{ status: number }>();
    const api = mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "DELETE /logistics/vessels/V-1/": [() => reply.promise],
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Deactivate Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /^deactivate$/i })
    );
    const busy = await within(dialog).findByRole("button", {
      name: /deactivating/i,
    });
    expect(busy).toBeDisabled();
    expect(
      within(dialog).getByRole("button", { name: /cancel/i })
    ).toBeDisabled();
    await userEvent.click(busy);
    expect(api.callsTo("DELETE", "/logistics/vessels/")).toHaveLength(1);
    reply.resolve({ status: 204 });
  });
});

describe("dismissing forms", () => {
  it("closing the add-vessel dialog with Escape sends nothing and resets the form", async () => {
    const api = mockApi({ "GET /logistics/vessels/": { body: [] } });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: /add vessel/i })
    );
    await userEvent.type(
      within(await screen.findByRole("dialog")).getByLabelText(/vessel name/i),
      "Draft"
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    expect(api.callsTo("POST", "/logistics/vessels/")).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: /add vessel/i }));
    expect(
      within(await screen.findByRole("dialog")).getByLabelText(/vessel name/i)
    ).toHaveValue("");
  });

  it("closing the schedule dialog sends nothing", async () => {
    const api = mockApi({
      "GET /logistics/schedules/": { body: [] },
      "GET /logistics/vessels/": { body: [vesselDto()] },
    });
    renderCarrier(<CarrierSchedules />);
    await userEvent.click(
      await screen.findByRole("button", { name: /submit schedule/i })
    );
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    expect(api.callsTo("POST", "/logistics/schedules/")).toHaveLength(0);
  });
});

describe("tolerating unexpected server values", () => {
  it("status matching is case-insensitive and unknown statuses still render", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({
            id: "a",
            vessel_name: "Upper",
            status: "REJECTED",
            rejection_reason: "Wrong port.",
          }),
          scheduleDto({ id: "b", vessel_name: "Odd", status: "on_hold" }),
        ],
      },
    });
    renderCarrier(<CarrierSchedules />);
    const upper = within((await screen.findByText("Upper")).closest("tr")!);
    expect(upper.getByText("REJECTED")).toBeInTheDocument();
    expect(upper.getByText("Wrong port.")).toBeInTheDocument();
    const odd = within(screen.getByText("Odd").closest("tr")!);
    expect(odd.getByText("on_hold")).toBeInTheDocument();
  });

  it("a rejection reason is only shown on rejected rows", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({
            status: "approved",
            rejection_reason: "stale reason from an earlier review",
          }),
        ],
      },
    });
    renderCarrier(<CarrierSchedules />);
    await screen.findByText("approved");
    expect(screen.queryByText(/stale reason/)).not.toBeInTheDocument();
  });

  it("a malformed rate shows '—', never NaN or $0", async () => {
    mockApi({
      "GET /logistics/schedules/": { body: [scheduleDto({ rate: "n/a" })] },
    });
    renderCarrier(<CarrierSchedules />);
    const row = (await screen.findByText("Ubuntu Mariner")).closest("tr")!;
    expect(row.textContent).not.toMatch(/NaN|\$0\b/);
    expect(within(row).getAllByText("—").length).toBeGreaterThan(0);
  });

  it("a schedule on a since-deactivated vessel keeps showing that vessel", async () => {
    mockApi({
      "GET /logistics/schedules/": {
        body: [
          scheduleDto({ vessel_name: "Retired Star", status: "published" }),
        ],
      },
    });
    renderCarrier(<CarrierSchedules />);
    expect(await screen.findByText("Retired Star")).toBeInTheDocument();
  });

  it("an unfamiliar vessel type from the server is kept when editing", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": {
        body: [vesselDto({ vessel_type: "General Cargo" })],
      },
      "PATCH /logistics/vessels/V-1/": { body: vesselDto() },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Edit Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByLabelText(/^type/i)).toHaveValue(
      "General Cargo"
    );
    // Changing something else does not silently rewrite the type.
    await userEvent.type(within(dialog).getByLabelText(/flag state/i), "!");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /save changes/i })
    );
    await waitFor(() =>
      expect(api.callsTo("PATCH", "/logistics/vessels/V-1/")[0]?.body).toEqual({
        flag_state: "Liberia!",
      })
    );
  });

  it("a 404 on edit (vessel gone) is reported inside the dialog", async () => {
    mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "PATCH /logistics/vessels/V-1/": {
        status: 404,
        body: { detail: "Not found." },
      },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Edit Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/flag state/i), "x");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /save changes/i })
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Not found."
    );
  });

  it("ids with reserved characters are encoded in the URL", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": { body: [vesselDto({ id: "a/b c" })] },
      "DELETE /logistics/vessels/a%2Fb%20c/": { status: 204 },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Deactivate Ubuntu Mariner" })
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: /^deactivate$/i,
      })
    );
    await waitFor(() =>
      expect(
        api.callsTo("DELETE", "/logistics/vessels/a%2Fb%20c/")
      ).toHaveLength(1)
    );
  });
});

describe("navigation", () => {
  const layout = readFileSync(
    join(process.cwd(), "app", "(dashboard)", "carrier", "layout.tsx"),
    "utf-8"
  );

  it("the carrier layout builds its menu from carrierMenuItems with the awaiting count", () => {
    // The labels, order and badge rules are tested in menu.test.tsx.
    expect(layout).toMatch(/carrierMenuItems\(/);
    expect(layout).toMatch(/canCarrierAct/);
    expect(layout).not.toMatch(/\/carrier\/integration/);
  });

  it("the vessel and schedule routes render the real screens, not 'Coming soon'", () => {
    for (const route of ["vessels", "schedules"]) {
      const page = readFileSync(
        join(process.cwd(), "app", "(dashboard)", "carrier", route, "page.tsx"),
        "utf-8"
      );
      expect(page).not.toMatch(/ComingSoon/);
      expect(page).toMatch(
        /components\/logistics\/carrier\/Carrier(Vessels|Schedules)/
      );
    }
  });
});
