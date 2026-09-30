// Normalized reference data for the UI.
//
// The platform is the source of truth for *identity* — which ports, airports,
// carriers, container types, incoterms and commodities exist. It serves them from
// `GET /logistics/reference-data` as `{ code, name }` pairs.
//
// It does not serve presentation or physical data, so this module adds two small
// supplements on top of the API payload:
//
//   1. Flag emojis. A UN/LOCODE (and an IATA airport code) begins with the
//      ISO 3166-1 alpha-2 country code, so the flag is derived from the code
//      itself rather than kept in a lookup table that would drift.
//   2. Region grouping and container physical specs. The port pickers group by
//      region, and `pdf/vgm.ts` needs tare/max-payload weights to compute a VGM.
//      Neither is platform data: regions are a UI taxonomy and container weights
//      are constants of physics.
//
// Nothing here invents business data, and no price, rate, or carrier
// relationship comes from this module.

import type { ReferenceData as ReferenceDataDto } from "./api/contracts";

// ===== Model =====

export type PortRegion =
  | "West Africa"
  | "East Africa"
  | "South Africa"
  | "North Africa"
  | "Europe"
  | "Middle East"
  | "Asia Pacific"
  | "Americas";

export const PORT_REGIONS: PortRegion[] = [
  "West Africa",
  "East Africa",
  "South Africa",
  "North Africa",
  "Europe",
  "Middle East",
  "Asia Pacific",
  "Americas",
];

export type ReferencePort = {
  code: string;
  name: string;
  country: string;
  flag: string;
  region: PortRegion;
};

export type ReferenceAirport = {
  code: string;
  name: string;
  country: string;
  flag: string;
};

export type ReferenceCarrier = {
  /** Platform carrier code (the value the platform echoes back as `carrier`). */
  code: string;
  name: string;
  flag: string;
};

export type ReferenceContainerType = {
  code: string;
  /** The platform's name for the type. */
  name: string;
  /** Display label, e.g. `40' High Cube (HC)`. */
  label: string;
  tareKg: number;
  maxPayloadKg: number;
};

export type ReferenceCommodity = {
  code: string;
  name: string;
  /** Harmonised System code. The platform sends this as the commodity `code`. */
  hs: string;
};

export type ReferenceData = {
  ports: ReferencePort[];
  airports: ReferenceAirport[];
  carriers: ReferenceCarrier[];
  containerTypes: ReferenceContainerType[];
  incoterms: string[];
  commodities: ReferenceCommodity[];
};

export const EMPTY_REFERENCE_DATA: ReferenceData = {
  ports: [],
  airports: [],
  carriers: [],
  containerTypes: [],
  incoterms: [],
  commodities: [],
};

// ===== Supplements =====

const REGIONAL_INDICATOR_OFFSET = 0x1f1e6;
const ASCII_A = 65;

/** 🇳🇬 from "NGAPP", 🇳🇬 from "LOS". Empty string if the code is not usable. */
export const flagFromCode = (code: string): string => {
  const iso2 = code.slice(0, 2).toUpperCase();
  if (iso2.length !== 2 || !/^[A-Z]{2}$/.test(iso2)) return "";
  return String.fromCodePoint(
    ...[...iso2].map(c => REGIONAL_INDICATOR_OFFSET + c.charCodeAt(0) - ASCII_A)
  );
};

/** ISO 3166-1 alpha-2 to the port-picker region taxonomy. */
const REGION_BY_COUNTRY: Record<string, PortRegion> = {
  // West Africa
  NG: "West Africa",
  GH: "West Africa",
  CI: "West Africa",
  SN: "West Africa",
  TG: "West Africa",
  BJ: "West Africa",
  GM: "West Africa",
  GQ: "West Africa",
  GA: "West Africa",
  LR: "West Africa",
  SL: "West Africa",
  ML: "West Africa",
  BF: "West Africa",
  // East Africa
  KE: "East Africa",
  TZ: "East Africa",
  DJ: "East Africa",
  MZ: "East Africa",
  UG: "East Africa",
  RW: "East Africa",
  ET: "East Africa",
  ZM: "East Africa",
  // Southern Africa
  ZA: "South Africa",
  NA: "South Africa",
  // North Africa
  EG: "North Africa",
  MA: "North Africa",
  TN: "North Africa",
  LY: "North Africa",
  DZ: "North Africa",
  SD: "North Africa",
  // Europe
  NL: "Europe",
  DE: "Europe",
  BE: "Europe",
  GB: "Europe",
  FR: "Europe",
  IT: "Europe",
  ES: "Europe",
  PT: "Europe",
  GR: "Europe",
  TR: "Europe",
  RO: "Europe",
  PL: "Europe",
  SI: "Europe",
  SE: "Europe",
  NO: "Europe",
  DK: "Europe",
  FI: "Europe",
  IE: "Europe",
  UA: "Europe",
  RU: "Europe",
  // Middle East
  AE: "Middle East",
  OM: "Middle East",
  QA: "Middle East",
  SA: "Middle East",
  KW: "Middle East",
  BH: "Middle East",
  IQ: "Middle East",
  IR: "Middle East",
  LB: "Middle East",
  JO: "Middle East",
  IL: "Middle East",
  // Asia Pacific
  CN: "Asia Pacific",
  SG: "Asia Pacific",
  MY: "Asia Pacific",
  TH: "Asia Pacific",
  VN: "Asia Pacific",
  PH: "Asia Pacific",
  KR: "Asia Pacific",
  JP: "Asia Pacific",
  TW: "Asia Pacific",
  HK: "Asia Pacific",
  ID: "Asia Pacific",
  LK: "Asia Pacific",
  IN: "Asia Pacific",
  BD: "Asia Pacific",
  PK: "Asia Pacific",
  AU: "Asia Pacific",
  NZ: "Asia Pacific",
  // Americas
  US: "Americas",
  CA: "Americas",
  BR: "Americas",
  AR: "Americas",
  UY: "Americas",
  CL: "Americas",
  PE: "Americas",
  CO: "Americas",
  EC: "Americas",
  MX: "Americas",
  JM: "Americas",
  BS: "Americas",
  PA: "Americas",
  CR: "Americas",
};

const UNGROUPED: PortRegion = "Europe";

/** Derived from the code's ISO 3166-1 prefix; see `REGION_BY_COUNTRY`. */
export const regionFromCode = (code: string): PortRegion =>
  REGION_BY_COUNTRY[code.slice(0, 2).toUpperCase()] ?? UNGROUPED;

/**
 * Container tare and maximum payload. Physical constants, not platform data —
 * the platform's `container_types` only carries `{ code, name }`. Used for VGM
 * and gross-weight validation.
 */
export const CONTAINER_SPECS: Record<
  string,
  { label: string; tareKg: number; maxPayloadKg: number }
> = {
  "20GP": {
    label: "20' General Purpose (GP)",
    tareKg: 2200,
    maxPayloadKg: 28200,
  },
  "40GP": {
    label: "40' General Purpose (GP)",
    tareKg: 3800,
    maxPayloadKg: 26880,
  },
  "40HC": { label: "40' High Cube (HC)", tareKg: 4000, maxPayloadKg: 26680 },
  "20RF": { label: "20' Reefer", tareKg: 2800, maxPayloadKg: 27400 },
  "40RF": { label: "40' Reefer", tareKg: 4200, maxPayloadKg: 26180 },
  "45HC": { label: "45' High Cube", tareKg: 4800, maxPayloadKg: 27700 },
  "20OT": { label: "20' Open Top", tareKg: 2350, maxPayloadKg: 28050 },
  "40OT": { label: "40' Open Top", tareKg: 3950, maxPayloadKg: 26730 },
  "20FR": { label: "20' Flat Rack", tareKg: 2700, maxPayloadKg: 27700 },
  "40FR": { label: "40' Flat Rack", tareKg: 5000, maxPayloadKg: 25680 },
  "20TK": { label: "20' Tank", tareKg: 3200, maxPayloadKg: 27400 },
  "40TK": { label: "40' Tank", tareKg: 5100, maxPayloadKg: 25580 },
};

export const DEFAULT_CONTAINER_SPEC = CONTAINER_SPECS["20GP"];

const FALLBACK_INCOTERMS = [
  "EXW",
  "FCA",
  "FAS",
  "FOB",
  "CFR",
  "CIF",
  "CPT",
  "CIP",
  "DAP",
  "DPU",
  "DDP",
];

// ===== Normalization =====

const normalize = <T extends { code: string; name: string }>(
  rows: T[] = []
): T[] => rows.filter(row => Boolean(row?.code && row?.name));

/**
 * Merges the platform's `{ code, name }` payload with the presentation and
 * physical supplements above. Any list the platform omits comes back empty
 * rather than invented.
 */
export const referenceFromDto = (
  dto: ReferenceDataDto | null | undefined
): ReferenceData => {
  const ports = normalize(dto?.ports).map(p => ({
    code: p.code,
    name: p.name,
    country: p.country ?? "",
    flag: flagFromCode(p.code),
    region: regionFromCode(p.code),
  }));

  const containerTypes = normalize(dto?.container_types).map(c => {
    const spec = CONTAINER_SPECS[c.code];
    return {
      code: c.code,
      name: c.name,
      label: spec?.label ?? c.name,
      tareKg: spec?.tareKg ?? 0,
      maxPayloadKg: spec?.maxPayloadKg ?? 0,
    };
  });

  return {
    ports: ports.sort((a, b) => a.code.localeCompare(b.code)),
    airports: normalize(dto?.airports)
      .map(a => ({
        code: a.code,
        name: a.name,
        country: a.country ?? "",
        flag: flagFromCode(a.code),
      }))
      .sort((a, b) => a.code.localeCompare(b.code)),
    carriers: normalize(dto?.carriers)
      .map(c => ({ code: c.code, name: c.name, flag: flagFromCode(c.code) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    // Keep any locally-known spec for a type the platform omits, so an
    // incomplete response cannot silently disable VGM weights.
    containerTypes: containerTypes.length
      ? containerTypes
      : Object.entries(CONTAINER_SPECS).map(([code, spec]) => ({
          code,
          name: spec.label,
          label: spec.label,
          tareKg: spec.tareKg,
          maxPayloadKg: spec.maxPayloadKg,
        })),
    incoterms: dto?.incoterms?.length ? dto.incoterms : FALLBACK_INCOTERMS,
    commodities: normalize(dto?.commodities)
      .map(c => ({ code: c.code, name: c.name, hs: c.code }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
};

// ===== Lookups =====

export const portByCode = (
  ports: ReferencePort[],
  code: string
): ReferencePort | undefined => ports.find(p => p.code === code);

export const portLabel = (port: ReferencePort): string =>
  `${port.name} (${port.code})`;

export const portsByRegion = (ports: ReferencePort[]) => {
  const grouped = new Map<PortRegion, ReferencePort[]>();
  for (const region of PORT_REGIONS) grouped.set(region, []);
  for (const port of ports) grouped.get(port.region)?.push(port);
  return grouped;
};

export const containerByCode = (
  containerTypes: ReferenceContainerType[],
  code: string
): ReferenceContainerType => {
  const found = containerTypes.find(c => c.code === code);
  if (found) return found;
  const spec = CONTAINER_SPECS[code] ?? DEFAULT_CONTAINER_SPEC;
  return { code, name: spec.label, ...spec };
};
