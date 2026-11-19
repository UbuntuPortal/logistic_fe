// Form → API mapping for the carrier vessel and schedule screens.
//
// The forms keep the field names of the original carrier UI (teu, grt, flag,
// built, vesselId, etd, eta, availableTeu, cutoff). This module is the one
// place those names are translated into the API's, per the carrier
// schedules/vessels addendum:
//
//   vessel:   name, imo, type→vessel_type, teu→teu_capacity,
//             grt→gross_tonnage, flag→flag_state, built→year_built
//   schedule: vesselId→vessel, etd→departure_date, eta→arrival_date,
//             availableTeu→available_teu, cutoff→cutoff_date, rate→rate,
//             POL/POD names and codes keep their API names
//
// Neither body carries a carrier: the server takes it from the token.

import { portByCode, type ReferencePort } from "../reference";
import type { ScheduleCreate, Vessel, VesselWrite } from "../api/contracts";

// ---- Vessels ---------------------------------------------------------------

/** Every field is a string while it is being edited; blank means "not given". */
export type VesselForm = {
  name: string;
  imo: string;
  type: string;
  teu: string;
  grt: string;
  flag: string;
  built: string;
};

export const EMPTY_VESSEL_FORM: VesselForm = {
  name: "",
  imo: "",
  type: "Container",
  teu: "",
  grt: "",
  flag: "",
  built: "",
};

const FORM_TO_API = {
  name: "name",
  imo: "imo",
  type: "vessel_type",
  teu: "teu_capacity",
  grt: "gross_tonnage",
  flag: "flag_state",
  built: "year_built",
} as const satisfies Record<keyof VesselForm, keyof VesselWrite>;

const NUMERIC = new Set<keyof VesselForm>(["teu", "grt", "built"]);

/** API field → the form field its validation error belongs on. */
export const VESSEL_FIELD_OF: Record<string, keyof VesselForm> =
  Object.fromEntries(
    Object.entries(FORM_TO_API).map(([form, api]) => [api, form])
  ) as Record<string, keyof VesselForm>;

const blank = (v: string) => v.trim() === "";
const value = (key: keyof VesselForm, v: string): string | number =>
  NUMERIC.has(key) ? Number(v) : v.trim();

/** `POST /logistics/vessels/`: only `name` is required; blanks are omitted. */
export function vesselCreateBody(form: VesselForm): VesselWrite {
  const body: Record<string, string | number> = {};
  for (const key of Object.keys(FORM_TO_API) as (keyof VesselForm)[]) {
    if (blank(form[key])) continue;
    body[FORM_TO_API[key]] = value(key, form[key]);
  }
  return body as VesselWrite;
}

/** Prefill the edit form from the server's record. */
export function vesselToForm(v: Vessel): VesselForm {
  const s = (x: string | number | null | undefined) =>
    x === null || x === undefined ? "" : String(x);
  return {
    name: v.name,
    imo: s(v.imo),
    type: s(v.vessel_type),
    teu: s(v.teu_capacity),
    grt: s(v.gross_tonnage),
    flag: s(v.flag_state),
    built: s(v.year_built),
  };
}

/**
 * `PATCH /logistics/vessels/{id}/`: only the fields the user changed. Clearing
 * an optional field sends `null`, so the server stores the clear rather than
 * silently keeping the old value.
 */
export function vesselUpdateBody(
  form: VesselForm,
  original: Vessel
): VesselWrite {
  const before = vesselToForm(original);
  const body: Record<string, string | number | null> = {};
  for (const key of Object.keys(FORM_TO_API) as (keyof VesselForm)[]) {
    if (form[key].trim() === before[key].trim()) continue;
    body[FORM_TO_API[key]] = blank(form[key]) ? null : value(key, form[key]);
  }
  return body as VesselWrite;
}

// ---- Schedules -------------------------------------------------------------

export type ScheduleForm = {
  vesselId: string;
  polCode: string;
  podCode: string;
  etd: string;
  eta: string;
  availableTeu: string;
  cutoff: string;
  rate: string;
};

export const EMPTY_SCHEDULE_FORM: ScheduleForm = {
  vesselId: "",
  polCode: "",
  podCode: "",
  etd: "",
  eta: "",
  availableTeu: "",
  cutoff: "",
  rate: "",
};

/** API field → the form field its validation error belongs on. */
export const SCHEDULE_FIELD_OF: Record<string, keyof ScheduleForm> = {
  vessel: "vesselId",
  pol: "polCode",
  pol_code: "polCode",
  pod: "podCode",
  pod_code: "podCode",
  departure_date: "etd",
  arrival_date: "eta",
  available_teu: "availableTeu",
  cutoff_date: "cutoff",
  rate: "rate",
};

/** The fields the API requires before it will accept a schedule. */
export const scheduleFormComplete = (f: ScheduleForm) =>
  [f.vesselId, f.polCode, f.podCode, f.etd, f.eta].every(v => !blank(v));

/**
 * `POST /logistics/schedules/`. Port names come from the platform's reference
 * list; if a code is not in it, the code stands in for the name rather than an
 * invented one. `route` and `transit_days` are left to the server to derive.
 */
export function scheduleCreateBody(
  form: ScheduleForm,
  ports: ReferencePort[]
): ScheduleCreate {
  const polCode = form.polCode.trim().toUpperCase();
  const podCode = form.podCode.trim().toUpperCase();
  const body: ScheduleCreate = {
    vessel: form.vesselId,
    pol: portByCode(ports, polCode)?.name ?? polCode,
    pol_code: polCode,
    pod: portByCode(ports, podCode)?.name ?? podCode,
    pod_code: podCode,
    departure_date: form.etd,
    arrival_date: form.eta,
  };
  if (!blank(form.availableTeu)) body.available_teu = Number(form.availableTeu);
  if (!blank(form.cutoff)) body.cutoff_date = form.cutoff;
  if (!blank(form.rate)) body.rate = form.rate.trim();
  return body;
}
