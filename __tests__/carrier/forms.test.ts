import { describe, expect, it } from "vitest";
import {
  EMPTY_SCHEDULE_FORM,
  EMPTY_VESSEL_FORM,
  SCHEDULE_FIELD_OF,
  VESSEL_FIELD_OF,
  scheduleCreateBody,
  scheduleFormComplete,
  vesselCreateBody,
  vesselToForm,
  vesselUpdateBody,
} from "@/lib/logistics/carrier/forms";
import { PORTS, vesselDto } from "@/test-utils/carrier";

// The field mapping in the carrier schedules/vessels addendum, section 3.

describe("vessel form → API", () => {
  const full = {
    name: " Ubuntu Mariner ",
    imo: "1234567",
    type: "Container",
    teu: "4000",
    grt: "50000",
    flag: "Liberia",
    built: "2020",
  };

  it("renames every field to the API's name and sends numbers as numbers", () => {
    expect(vesselCreateBody(full)).toEqual({
      name: "Ubuntu Mariner",
      imo: "1234567",
      vessel_type: "Container",
      teu_capacity: 4000,
      gross_tonnage: 50000,
      flag_state: "Liberia",
      year_built: 2020,
    });
  });

  it("omits optional fields left blank (only name is required)", () => {
    expect(
      vesselCreateBody({ ...EMPTY_VESSEL_FORM, name: "Solo", type: "" })
    ).toEqual({ name: "Solo" });
  });

  it("never sends a carrier or an id", () => {
    const body = vesselCreateBody(full) as Record<string, unknown>;
    expect(body).not.toHaveProperty("carrier");
    expect(body).not.toHaveProperty("carrierId");
    expect(body).not.toHaveProperty("id");
    expect(body).not.toHaveProperty("is_active");
  });

  it("round-trips a server record into the edit form", () => {
    expect(vesselToForm(vesselDto({ imo: null, year_built: null }))).toEqual({
      name: "Ubuntu Mariner",
      imo: "",
      type: "Container",
      teu: "4000",
      grt: "50000",
      flag: "Liberia",
      built: "",
    });
  });

  it("PATCHes only the fields that changed", () => {
    const v = vesselDto();
    const form = { ...vesselToForm(v), teu: "4500", flag: "Panama" };
    expect(vesselUpdateBody(form, v)).toEqual({
      teu_capacity: 4500,
      flag_state: "Panama",
    });
  });

  it("an untouched edit form produces an empty PATCH", () => {
    const v = vesselDto();
    expect(vesselUpdateBody(vesselToForm(v), v)).toEqual({});
  });

  it("clearing an optional field sends null, not an omission", () => {
    const v = vesselDto();
    expect(vesselUpdateBody({ ...vesselToForm(v), imo: "" }, v)).toEqual({
      imo: null,
    });
  });

  it("maps every API error key back to its form field", () => {
    expect(VESSEL_FIELD_OF).toEqual({
      name: "name",
      imo: "imo",
      vessel_type: "type",
      teu_capacity: "teu",
      gross_tonnage: "grt",
      flag_state: "flag",
      year_built: "built",
    });
  });
});

describe("schedule form → API", () => {
  const form = {
    vesselId: "V-1",
    polCode: "NGLOS",
    podCode: "NLRTM",
    etd: "2027-01-10",
    eta: "2027-02-05",
    availableTeu: "120",
    cutoff: "2027-01-05",
    rate: "1500.00",
  };

  it("matches the addendum's example request exactly", () => {
    expect(scheduleCreateBody(form, PORTS)).toEqual({
      vessel: "V-1",
      pol: "Lagos",
      pol_code: "NGLOS",
      pod: "Rotterdam",
      pod_code: "NLRTM",
      departure_date: "2027-01-10",
      arrival_date: "2027-02-05",
      available_teu: 120,
      cutoff_date: "2027-01-05",
      rate: "1500.00",
    });
  });

  it("omits the optional fields when blank and leaves route/transit to the server", () => {
    const body = scheduleCreateBody(
      { ...form, availableTeu: "", cutoff: "", rate: " " },
      PORTS
    );
    expect(Object.keys(body).sort()).toEqual(
      [
        "arrival_date",
        "departure_date",
        "pod",
        "pod_code",
        "pol",
        "pol_code",
        "vessel",
      ].sort()
    );
  });

  it("uses the code as the port name when the reference list lacks it, never an invented name", () => {
    const body = scheduleCreateBody({ ...form, polCode: "ghtem" }, []);
    expect(body.pol_code).toBe("GHTEM");
    expect(body.pol).toBe("GHTEM");
  });

  it("never sends a carrier", () => {
    expect(scheduleCreateBody(form, PORTS)).not.toHaveProperty("carrier");
  });

  it("requires vessel, both ports and both dates before it can be sent", () => {
    expect(scheduleFormComplete(form)).toBe(true);
    expect(scheduleFormComplete(EMPTY_SCHEDULE_FORM)).toBe(false);
    for (const key of ["vesselId", "polCode", "podCode", "etd", "eta"] as const)
      expect(scheduleFormComplete({ ...form, [key]: "" })).toBe(false);
    // Optional fields do not gate submission.
    expect(
      scheduleFormComplete({ ...form, availableTeu: "", cutoff: "", rate: "" })
    ).toBe(true);
  });

  it("routes server validation keys to form fields", () => {
    expect(SCHEDULE_FIELD_OF.vessel).toBe("vesselId");
    expect(SCHEDULE_FIELD_OF.arrival_date).toBe("eta");
    expect(SCHEDULE_FIELD_OF.cutoff_date).toBe("cutoff");
    expect(SCHEDULE_FIELD_OF.pod_code).toBe("podCode");
  });
});
