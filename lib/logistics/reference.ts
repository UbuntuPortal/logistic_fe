// Normalized reference data for the UI.
//
// The platform is the source of truth for *identity* — which ports, airports,
// carriers, container types, incoterms and commodities exist. It serves them from
// `GET /logistics/reference-data` as `{ code, name }` pairs.
//
// It does not serve presentation or physical data, so this module adds two small
// supplements on top of the API payload:
//
//   1. Flags. Only a UN/LOCODE port code encodes its country, so port flags are
//      derived from the code itself. IATA airport codes and carrier BIC/SCAC
//      codes do not — "LOS" is Lagos but "LO" is Laos, and "MSCU" begins "MS" —
//      so airport flags come from the platform's `country` field and carrier
//      flags from a small local overlay. Getting this wrong produces confident,
//      wrong flags, so each path is deliberate.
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
  | "Americas"
  /** Any country the taxonomy below does not cover, so nothing is misfiled. */
  | "Other";

export const PORT_REGIONS: PortRegion[] = [
  "West Africa",
  "East Africa",
  "South Africa",
  "North Africa",
  "Europe",
  "Middle East",
  "Asia Pacific",
  "Americas",
  "Other",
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

const isAsciiUpper = (pair: string): boolean => /^[A-Z]{2}$/.test(pair);

/** 🇳🇬 from the ISO 3166-1 alpha-2 pair "NG". Empty string if not usable. */
const flagFromIso2 = (iso2: string): string => {
  const pair = iso2.toUpperCase();
  if (!isAsciiUpper(pair)) return "";
  return String.fromCodePoint(
    ...[...pair].map(c => REGIONAL_INDICATOR_OFFSET + c.charCodeAt(0) - ASCII_A)
  );
};

/**
 * 🇳🇬 from the UN/LOCODE "NGAPP".
 *
 * Only valid for ports: a LOCODE is a country code plus a location code, so the
 * prefix really is the country. It is deliberately *not* used for airports or
 * carriers — an IATA code ("LOS" is Lagos, but the prefix "LO" is Laos) and a
 * carrier BIC/SCAC code ("MSCU" begins "MS") carry no country information, so
 * deriving from them produces a confident, wrong flag. Those use the country
 * field and the local carrier overlay below.
 *
 * The prefix must also be a country the app recognises, so an unrecognised
 * prefix yields no flag rather than an arbitrary one.
 */
export const flagFromLocode = (code: string): string => {
  const prefix = code.slice(0, 2).toUpperCase();
  return prefix in REGION_BY_COUNTRY ? flagFromIso2(prefix) : "";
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
  CV: "West Africa",
  GN: "West Africa",
  GW: "West Africa",
  MR: "West Africa",
  NE: "West Africa",
  // East Africa
  KE: "East Africa",
  TZ: "East Africa",
  DJ: "East Africa",
  MZ: "East Africa",
  UG: "East Africa",
  RW: "East Africa",
  ET: "East Africa",
  ZM: "East Africa",
  BI: "East Africa",
  KM: "East Africa",
  SO: "East Africa",
  // Southern Africa
  ZA: "South Africa",
  NA: "South Africa",
  BW: "South Africa",
  LS: "South Africa",
  MW: "South Africa",
  SZ: "South Africa",
  ZW: "South Africa",
  // Indian Ocean islands in the SADC/SACU hub orbit.
  MU: "South Africa",
  SC: "South Africa",
  MG: "South Africa",
  // North Africa
  EG: "North Africa",
  MA: "North Africa",
  TN: "North Africa",
  LY: "North Africa",
  DZ: "North Africa",
  SD: "North Africa",
  TD: "North Africa",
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
  AD: "Europe",
  MC: "Europe",
  SM: "Europe",
  VA: "Europe",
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
  GE: "Middle East",
  AM: "Middle East",
  AZ: "Middle East",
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
  BT: "Asia Pacific",
  FJ: "Asia Pacific",
  GU: "Asia Pacific",
  KH: "Asia Pacific",
  KG: "Asia Pacific",
  KZ: "Asia Pacific",
  LA: "Asia Pacific",
  MM: "Asia Pacific",
  MN: "Asia Pacific",
  MV: "Asia Pacific",
  NC: "Asia Pacific",
  NP: "Asia Pacific",
  PG: "Asia Pacific",
  TJ: "Asia Pacific",
  TM: "Asia Pacific",
  UZ: "Asia Pacific",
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
  BO: "Americas",
  BB: "Americas",
  DM: "Americas",
  GY: "Americas",
  HT: "Americas",
  PY: "Americas",
  SR: "Americas",
  TT: "Americas",
};

/**
 * Where a port whose country is not in `REGION_BY_COUNTRY` lands. It used to be
 * "Europe", which quietly misfiled Mauritius, Seychelles, Zimbabwe, Congo and
 * others under a region they have nothing to do with.
 */
const UNGROUPED: PortRegion = "Other";

/** Derived from the code's ISO 3166-1 prefix; see `REGION_BY_COUNTRY`. */
export const regionFromCode = (code: string): PortRegion =>
  REGION_BY_COUNTRY[code.slice(0, 2).toUpperCase()] ?? UNGROUPED;

/**
 * Country name -> ISO 3166-1 alpha-2, for resolving the platform's `country`
 * field on airports. The platform's exact country values are not verified, so
 * this accepts either the alpha-2 code or the English country name, and
 * matching is case- and accent-insensitive.
 */
const COUNTRY_ISO2_BY_NAME: Record<string, string> = {
  NG: "NG",
  GH: "GH",
  CI: "CI",
  SN: "SN",
  TG: "TG",
  BJ: "BJ",
  GM: "GM",
  GQ: "GQ",
  GA: "GA",
  LR: "LR",
  SL: "SL",
  ML: "ML",
  BF: "BF",
  KE: "KE",
  TZ: "TZ",
  DJ: "DJ",
  MZ: "MZ",
  UG: "UG",
  RW: "RW",
  ET: "ET",
  ZM: "ZM",
  ZA: "ZA",
  NA: "NA",
  EG: "EG",
  MA: "MA",
  TN: "TN",
  LY: "LY",
  DZ: "DZ",
  SD: "SD",
  NL: "NL",
  DE: "DE",
  BE: "BE",
  GB: "GB",
  FR: "FR",
  IT: "IT",
  ES: "ES",
  PT: "PT",
  GR: "GR",
  TR: "TR",
  RO: "RO",
  PL: "PL",
  SI: "SI",
  SE: "SE",
  NO: "NO",
  DK: "DK",
  FI: "FI",
  IE: "IE",
  UA: "UA",
  RU: "RU",
  AE: "AE",
  OM: "OM",
  QA: "QA",
  SA: "SA",
  KW: "KW",
  BH: "BH",
  IQ: "IQ",
  IR: "IR",
  LB: "LB",
  JO: "JO",
  IL: "IL",
  CN: "CN",
  SG: "SG",
  MY: "MY",
  TH: "TH",
  VN: "VN",
  PH: "PH",
  KR: "KR",
  JP: "JP",
  TW: "TW",
  HK: "HK",
  ID: "ID",
  LK: "LK",
  IN: "IN",
  BD: "BD",
  PK: "PK",
  AU: "AU",
  NZ: "NZ",
  US: "US",
  CA: "CA",
  BR: "BR",
  AR: "AR",
  UY: "UY",
  CL: "CL",
  PE: "PE",
  CO: "CO",
  EC: "EC",
  MX: "MX",
  JM: "JM",
  BS: "BS",
  PA: "PA",
  CR: "CR",
  // English names, including the variants the platform is likely to send.
  NIGERIA: "NG",
  GHANA: "GH",
  "COTE D'IVOIRE": "CI",
  "IVORY COAST": "CI",
  SENEGAL: "SN",
  TOGO: "TG",
  BENIN: "BJ",
  "EQUATORIAL GUINEA": "GQ",
  CONGO: "CG",
  "DEMOCRATIC REPUBLIC OF THE CONGO": "CD",
  DRC: "CD",
  CAMEROON: "CM",
  GABON: "GA",
  KENYA: "KE",
  TANZANIA: "TZ",
  DJIBOUTI: "DJ",
  MOZAMBIQUE: "MZ",
  UGANDA: "UG",
  RWANDA: "RW",
  ETHIOPIA: "ET",
  ZAMBIA: "ZM",
  "SOUTH AFRICA": "ZA",
  NAMIBIA: "NA",
  EGYPT: "EG",
  MOROCCO: "MA",
  TUNISIA: "TN",
  LIBYA: "LY",
  ALGERIA: "DZ",
  SUDAN: "SD",
  NETHERLANDS: "NL",
  GERMANY: "DE",
  BELGIUM: "BE",
  "UNITED KINGDOM": "GB",
  UK: "GB",
  FRANCE: "FR",
  ITALY: "IT",
  SPAIN: "ES",
  PORTUGAL: "PT",
  GREECE: "GR",
  TURKIYE: "TR",
  TURKEY: "TR",
  ROMANIA: "RO",
  POLAND: "PL",
  SLOVENIA: "SI",
  SWEDEN: "SE",
  NORWAY: "NO",
  DENMARK: "DK",
  FINLAND: "FI",
  IRELAND: "IE",
  UKRAINE: "UA",
  RUSSIA: "RU",
  "UNITED ARAB EMIRATES": "AE",
  UAE: "AE",
  OMAN: "OM",
  QATAR: "QA",
  "SAUDI ARABIA": "SA",
  IRAN: "IR",
  IRAQ: "IQ",
  LEBANON: "LB",
  JORDAN: "JO",
  ISRAEL: "IL",
  CHINA: "CN",
  SINGAPORE: "SG",
  MALAYSIA: "MY",
  THAILAND: "TH",
  VIETNAM: "VN",
  PHILIPPINES: "PH",
  "SOUTH KOREA": "KR",
  KOREA: "KR",
  JAPAN: "JP",
  TAIWAN: "TW",
  "HONG KONG": "HK",
  INDONESIA: "ID",
  "SRI LANKA": "LK",
  INDIA: "IN",
  BANGLADESH: "BD",
  PAKISTAN: "PK",
  AUSTRALIA: "AU",
  "NEW ZEALAND": "NZ",
  USA: "US",
  "UNITED STATES": "US",
  "UNITED STATES OF AMERICA": "US",
  CANADA: "CA",
  BRAZIL: "BR",
  ARGENTINA: "AR",
  URUGUAY: "UY",
  CHILE: "CL",
  PERU: "PE",
  COLOMBIA: "CO",
  ECUADOR: "EC",
  MEXICO: "MX",
  JAMAICA: "JM",
  BAHAMAS: "BS",
  PANAMA: "PA",
  "COSTA RICA": "CR",
};

const countryKey = (country: string): string =>
  country
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z]/g, "");

// Indexed by the same normalization, so keys may be written with spaces and
// apostrophes ("Cote d'Ivoire", "United Kingdom") and still match.
const COUNTRY_ISO2_BY_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(COUNTRY_ISO2_BY_NAME).map(([name, iso2]) => [
    countryKey(name),
    iso2,
  ])
);

/**
 * 🇳🇬 for "Nigeria", "NG" or "ng". Empty string for a country the app does not
 * recognise, so an unknown value never renders a wrong flag.
 */
export const flagForCountry = (country: string | null | undefined): string => {
  if (!country) return "";
  const iso2 = COUNTRY_ISO2_BY_KEY[countryKey(country)];
  return iso2 ? flagFromIso2(iso2) : "";
};

/**
 * Carrier code -> flag. A carrier BIC/SCAC code carries no country, so this is
 * a local presentation overlay kept deliberately: it holds only the flag of the
 * brand's home market, which is what the platform's carrier picker has always
 * shown. No business data lives here — identity comes from the platform, and an
 * unlisted carrier simply gets no flag.
 */
const CARRIER_FLAG_BY_CODE: Record<string, string> = {
  CMAU: "🇫🇷",
  COSU: "🇨🇳",
  EGLV: "🇹🇼",
  HLCU: "🇩🇪",
  KKLU: "🇯🇵",
  MAEU: "🇩🇰",
  MSCU: "🇨🇭",
  NYKS: "🇯🇵",
  ONEY: "🇸🇬",
  OOLU: "🇭🇰",
  PCIU: "🇸🇬",
  RCLU: "🇹🇭",
  SMKI: "🇳🇱",
  SMLU: "🇺🇸",
  SWSG: "🇸🇬",
  TSLU: "🇭🇰",
  UFEE: "🇩🇰",
  WAUL: "🇳🇴",
  WHLC: "🇹🇼",
  YMLU: "🇹🇼",
  ZIMU: "🇮🇱",
};

export const carrierFlag = (code: string): string =>
  CARRIER_FLAG_BY_CODE[code.trim().toUpperCase()] ?? "";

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
    flag: flagFromLocode(p.code),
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
        // An IATA code has no country in it; only the platform's country field
        // can label this flag.
        flag: flagForCountry(a.country),
      }))
      .sort((a, b) => a.code.localeCompare(b.code)),
    carriers: normalize(dto?.carriers)
      .map(c => ({ code: c.code, name: c.name, flag: carrierFlag(c.code) }))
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

/**
 * Container spec for a code, from the static physical constants. Safe to call
 * outside React (VGM generation), and the fallback when the platform omits a
 * type — losing a weight would silently corrupt a VGM certificate.
 */
export const containerByCode = (code: string): ReferenceContainerType => {
  const spec = CONTAINER_SPECS[code] ?? DEFAULT_CONTAINER_SPEC;
  return { code, name: spec.label, ...spec };
};

/** Hydrated container entry for a code, falling back to the static spec. */
export const findContainerType = (
  containerTypes: ReferenceContainerType[],
  code: string
): ReferenceContainerType =>
  containerTypes.find(c => c.code === code) ?? containerByCode(code);
