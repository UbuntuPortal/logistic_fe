import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, renderCarrier, TOKEN, vesselDto } from "@/test-utils/carrier";
import { setCarrierSession } from "@/test-utils/next-auth-mock";
import CarrierVessels from "@/components/logistics/carrier/CarrierVessels";

// Carrier schedules/vessels addendum §1 — vessel management.

vi.mock("next-auth/react", () => import("@/test-utils/next-auth-mock"));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

beforeEach(() => setCarrierSession());
afterEach(() => vi.unstubAllGlobals());

const rowOf = async (name: string) =>
  (await screen.findByText(name)).closest("tr")!;

const openAdd = async () => {
  await userEvent.click(
    await screen.findByRole("button", { name: /add vessel/i })
  );
  return screen.findByRole("dialog");
};

const field = (dialog: HTMLElement, label: RegExp) =>
  within(dialog).getByLabelText(label);

describe("vessel list", () => {
  it("renders the server's vessels with every detail field", async () => {
    mockApi({ "GET /logistics/vessels/": { body: [vesselDto()] } });
    renderCarrier(<CarrierVessels />);
    const row = within(await rowOf("Ubuntu Mariner"));
    for (const text of [
      "1234567",
      "Container",
      "4,000",
      "50,000",
      "Liberia",
      "2020",
      "Active",
    ])
      expect(row.getByText(text)).toBeInTheDocument();
  });

  it("sends the bearer token and calls only the vessels endpoint", async () => {
    const api = mockApi({ "GET /logistics/vessels/": { body: [] } });
    renderCarrier(<CarrierVessels />);
    await screen.findByText(/haven't added any vessels/i);
    expect(api.calls.map(c => `${c.method} ${c.path}`)).toEqual([
      "GET /logistics/vessels/",
    ]);
    expect(api.calls[0].headers.Authorization).toBe(`Bearer ${TOKEN}`);
  });

  it("accepts a paginated response shape", async () => {
    mockApi({
      "GET /logistics/vessels/": { body: { results: [vesselDto()] } },
    });
    renderCarrier(<CarrierVessels />);
    expect(await screen.findByText("Ubuntu Mariner")).toBeInTheDocument();
  });

  it("shows '—' for missing optional fields rather than inventing values", async () => {
    mockApi({
      "GET /logistics/vessels/": {
        body: [
          vesselDto({
            imo: null,
            vessel_type: null,
            teu_capacity: null,
            gross_tonnage: null,
            flag_state: null,
            year_built: null,
          }),
        ],
      },
    });
    renderCarrier(<CarrierVessels />);
    const row = within(await rowOf("Ubuntu Mariner"));
    expect(row.getAllByText("—")).toHaveLength(6);
  });

  it("lists inactive vessels after active ones, without edit or deactivate actions", async () => {
    mockApi({
      "GET /logistics/vessels/": {
        body: [
          vesselDto({ id: "V-old", name: "Old Timer", is_active: false }),
          vesselDto({ id: "V-new", name: "New Star" }),
        ],
      },
    });
    renderCarrier(<CarrierVessels />);
    const old = within(await rowOf("Old Timer"));
    expect(old.getByText("Inactive")).toBeInTheDocument();
    expect(old.queryByRole("button")).not.toBeInTheDocument();
    const names = screen
      .getAllByRole("row")
      .slice(1)
      .map(r => within(r).getAllByRole("cell")[0].textContent?.trim());
    expect(names).toEqual(["New Star", "Old Timer"]);
  });

  it("shows an empty state that is distinct from loading", async () => {
    mockApi({ "GET /logistics/vessels/": [() => new Promise(() => {})] });
    renderCarrier(<CarrierVessels />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(
      screen.queryByText(/haven't added any vessels/i)
    ).not.toBeInTheDocument();
  });

  it("a 403 shows access denied, never an empty fleet", async () => {
    mockApi({
      "GET /logistics/vessels/": { status: 403, body: { detail: "Forbidden" } },
    });
    renderCarrier(<CarrierVessels />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /access denied/i
    );
    expect(
      screen.queryByText(/haven't added any vessels/i)
    ).not.toBeInTheDocument();
  });

  it("a failed load can be retried", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": [
        { status: 500, body: {} },
        { status: 500, body: {} },
        { body: [vesselDto()] },
      ],
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: /retry/i }, { timeout: 5000 })
    );
    expect(await screen.findByText("Ubuntu Mariner")).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/vessels/").length).toBe(3);
  });
});

describe("add a vessel", () => {
  it("POSTs the mapped body and shows the vessel only after the server stores it", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": [
        { body: [] },
        { body: [vesselDto({ id: "srv-42", name: "Ubuntu Mariner" })] },
      ],
      "POST /logistics/vessels/": {
        status: 201,
        body: vesselDto({ id: "srv-42" }),
      },
    });
    renderCarrier(<CarrierVessels />);
    const dialog = await openAdd();
    await userEvent.type(field(dialog, /vessel name/i), "Ubuntu Mariner");
    await userEvent.type(field(dialog, /imo number/i), "1234567");
    await userEvent.type(field(dialog, /teu capacity/i), "4000");
    await userEvent.type(field(dialog, /flag state/i), "Liberia");
    await userEvent.type(field(dialog, /built year/i), "2020");
    await userEvent.type(field(dialog, /^grt/i), "50000");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /add vessel/i })
    );

    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/vessels/")).toHaveLength(1)
    );
    expect(api.callsTo("POST", "/logistics/vessels/")[0].body).toEqual({
      name: "Ubuntu Mariner",
      imo: "1234567",
      vessel_type: "Container",
      teu_capacity: 4000,
      gross_tonnage: 50000,
      flag_state: "Liberia",
      year_built: 2020,
    });
    // The row comes from the refetch, not a local insert.
    expect(await screen.findByText("Ubuntu Mariner")).toBeInTheDocument();
    expect(api.callsTo("GET", "/logistics/vessels/")).toHaveLength(2);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("only a name is required; blank optional fields are not sent", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": { body: [] },
      "POST /logistics/vessels/": { status: 201, body: vesselDto() },
    });
    renderCarrier(<CarrierVessels />);
    const dialog = await openAdd();
    const submit = within(dialog).getByRole("button", { name: /add vessel/i });
    expect(submit).toBeDisabled();
    await userEvent.type(field(dialog, /vessel name/i), "Solo");
    expect(submit).toBeEnabled();
    await userEvent.click(submit);
    await waitFor(() =>
      expect(api.callsTo("POST", "/logistics/vessels/")[0]?.body).toEqual({
        name: "Solo",
        vessel_type: "Container",
      })
    );
  });

  it("maps server validation errors onto fields and keeps the form open with its input", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": { body: [] },
      "POST /logistics/vessels/": {
        status: 400,
        body: {
          imo: ["Enter a valid 7-digit IMO number."],
          year_built: ["Ensure this value is less than or equal to 2026."],
        },
      },
    });
    renderCarrier(<CarrierVessels />);
    const dialog = await openAdd();
    await userEvent.type(field(dialog, /vessel name/i), "Bad Data");
    await userEvent.type(field(dialog, /imo number/i), "12");
    await userEvent.type(field(dialog, /built year/i), "2099");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /add vessel/i })
    );

    expect(
      await within(dialog).findByText("Enter a valid 7-digit IMO number.")
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/less than or equal to 2026/)
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(field(dialog, /vessel name/i)).toHaveValue("Bad Data");
    // Nothing was added locally and the list was not refetched.
    expect(api.callsTo("GET", "/logistics/vessels/")).toHaveLength(1);
  });

  it("an error with no field shows as a form-level alert", async () => {
    mockApi({
      "GET /logistics/vessels/": { body: [] },
      "POST /logistics/vessels/": {
        status: 400,
        body: { non_field_errors: ["A vessel with this IMO already exists."] },
      },
    });
    renderCarrier(<CarrierVessels />);
    const dialog = await openAdd();
    await userEvent.type(field(dialog, /vessel name/i), "Dup");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /add vessel/i })
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "A vessel with this IMO already exists."
    );
  });

  it("a network failure is reported in the dialog", async () => {
    mockApi({
      "GET /logistics/vessels/": { body: [] },
      "POST /logistics/vessels/": { networkError: true },
    });
    renderCarrier(<CarrierVessels />);
    const dialog = await openAdd();
    await userEvent.type(field(dialog, /vessel name/i), "Offline");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /add vessel/i })
    );
    expect(await within(dialog).findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("edit a vessel", () => {
  it("prefills from the server record and PATCHes only the changed fields", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": [
        { body: [vesselDto()] },
        { body: [vesselDto({ teu_capacity: 4500 })] },
      ],
      "PATCH /logistics/vessels/V-1/": {
        body: vesselDto({ teu_capacity: 4500 }),
      },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Edit Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    expect(field(dialog, /vessel name/i)).toHaveValue("Ubuntu Mariner");
    const save = within(dialog).getByRole("button", { name: /save changes/i });
    expect(save).toBeDisabled();

    const teu = field(dialog, /teu capacity/i);
    await userEvent.clear(teu);
    await userEvent.type(teu, "4500");
    await userEvent.click(save);

    await waitFor(() =>
      expect(api.callsTo("PATCH", "/logistics/vessels/V-1/")).toHaveLength(1)
    );
    expect(api.callsTo("PATCH", "/logistics/vessels/V-1/")[0].body).toEqual({
      teu_capacity: 4500,
    });
    expect(await screen.findByText("4,500")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("clearing a field sends null so the server stores the clear", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "PATCH /logistics/vessels/V-1/": {
        body: vesselDto({ flag_state: null }),
      },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Edit Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.clear(field(dialog, /flag state/i));
    await userEvent.click(
      within(dialog).getByRole("button", { name: /save changes/i })
    );
    await waitFor(() =>
      expect(api.callsTo("PATCH", "/logistics/vessels/V-1/")[0]?.body).toEqual({
        flag_state: null,
      })
    );
  });

  it("a rejected edit keeps the dialog open with the error on the field", async () => {
    mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "PATCH /logistics/vessels/V-1/": {
        status: 400,
        body: { teu_capacity: ["Must be a positive number."] },
      },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Edit Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    const teu = field(dialog, /teu capacity/i);
    await userEvent.clear(teu);
    await userEvent.type(teu, "1");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /save changes/i })
    );
    expect(
      await within(dialog).findByText("Must be a positive number.")
    ).toBeInTheDocument();
  });
});

describe("deactivate a vessel", () => {
  it("asks first, sends DELETE, then shows the server's inactive row", async () => {
    const api = mockApi({
      "GET /logistics/vessels/": [
        { body: [vesselDto()] },
        { body: [vesselDto({ is_active: false })] },
      ],
      "DELETE /logistics/vessels/V-1/": { status: 204 },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Deactivate Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent(/no longer be chosen for new schedules/i);
    expect(api.callsTo("DELETE", "/logistics/vessels/")).toHaveLength(0);

    await userEvent.click(
      within(dialog).getByRole("button", { name: /^deactivate$/i })
    );
    await waitFor(() =>
      expect(api.callsTo("DELETE", "/logistics/vessels/V-1/")).toHaveLength(1)
    );
    // Still listed (history is kept), now inactive and without actions.
    const row = within(await rowOf("Ubuntu Mariner"));
    expect(await row.findByText("Inactive")).toBeInTheDocument();
    expect(row.queryByRole("button")).not.toBeInTheDocument();
  });

  it("cancel sends nothing", async () => {
    const api = mockApi({ "GET /logistics/vessels/": { body: [vesselDto()] } });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Deactivate Ubuntu Mariner" })
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: /cancel/i,
      })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(api.callsTo("DELETE", "/logistics/vessels/")).toHaveLength(0);
  });

  it("a refused deactivation is shown and the vessel stays active", async () => {
    mockApi({
      "GET /logistics/vessels/": { body: [vesselDto()] },
      "DELETE /logistics/vessels/V-1/": {
        status: 403,
        body: { detail: "You do not own this vessel." },
      },
    });
    renderCarrier(<CarrierVessels />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Deactivate Ubuntu Mariner" })
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: /^deactivate$/i })
    );
    expect(await within(dialog).findByRole("alert")).toBeInTheDocument();
    const row = within(screen.getByText("Ubuntu Mariner").closest("tr")!);
    expect(row.getByText("Active")).toBeInTheDocument();
  });
});
