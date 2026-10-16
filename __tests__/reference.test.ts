import {
  CONTAINER_SPECS,
  DEFAULT_CONTAINER_SPEC,
  EMPTY_REFERENCE_DATA,
  containerByCode,
  findContainerType,
  carrierFlag,
  flagForCountry,
  flagFromLocode,
  PORT_REGIONS,
  portByCode,
  portsByRegion,
  regionFromCode,
  referenceFromDto,
} from "../lib/logistics/reference";
import type { ReferenceData as ReferenceDataDto } from "../lib/logistics/api/contracts";

const DTO: ReferenceDataDto = {
  ports: [
    { code: "NGAPP", name: "Apapa (Lagos)", country: "Nigeria" },
    { code: "NLRTM", name: "Rotterdam", country: "Netherlands" },
  ],
  airports: [
    { code: "LOS", name: "Lagos", country: "Nigeria" },
    { code: "NBO", name: "Nairobi", country: "Kenya" },
  ],
  carriers: [
    { code: "MSCU", name: "MSC" },
    { code: "ZIMU", name: "ZIM" },
  ],
  container_types: [
    { code: "40HC", name: "40' High Cube" },
    { code: "20GP", name: "20' General Purpose" },
  ],
  incoterms: ["FOB", "CIF"],
  commodities: [{ code: "8471", name: "Computers" }],
};

describe("flagFromLocode", () => {
  it("derives the flag from the ISO 3166-1 prefix of a LOCODE", () => {
    expect(flagFromLocode("NGAPP")).toBe("\u{1F1F3}\u{1F1EC}");
    expect(flagFromLocode("NLRTM")).toBe("\u{1F1F3}\u{1F1F1}");
  });

  it("is case insensitive", () => {
    expect(flagFromLocode("ngapp")).toBe(flagFromLocode("NGAPP"));
  });

  it("refuses to derive a flag from an unrecognised country prefix", () => {
    // "ZZ" is not a country the app knows; a confident wrong flag is worse than
    // none. Note "LO" *is* Laos, which is why airport codes must not use this.
    expect(flagFromLocode("ZZTOP")).toBe("");
  });

  it("returns empty string for unusable input rather than throwing", () => {
    expect(flagFromLocode("")).toBe("");
    expect(flagFromLocode("N")).toBe("");
    expect(flagFromLocode("1G")).toBe("");
  });
});

describe("flagForCountry", () => {
  it("resolves an English country name", () => {
    expect(flagForCountry("Nigeria")).toBe("\u{1F1F3}\u{1F1EC}");
    expect(flagForCountry("United Kingdom")).toBe("\u{1F1EC}\u{1F1E7}");
  });

  it("is case and accent insensitive", () => {
    expect(flagForCountry("cote d'ivoire")).toBe("\u{1F1E8}\u{1F1EE}");
    expect(flagForCountry("Türkiye")).toBe("\u{1F1F9}\u{1F1F7}");
  });

  it("accepts an ISO alpha-2 code directly", () => {
    expect(flagForCountry("NG")).toBe("\u{1F1F3}\u{1F1EC}");
  });

  it("returns empty string for unknown or missing countries", () => {
    expect(flagForCountry("Atlantis")).toBe("");
    expect(flagForCountry("")).toBe("");
    expect(flagForCountry(null)).toBe("");
  });
});

describe("carrierFlag", () => {
  it("uses the local overlay, not the code prefix", () => {
    // "MS" would derive Malaysia; MSC is Swiss-headquartered in this product.
    expect(carrierFlag("MSCU")).toBe("\u{1F1E8}\u{1F1ED}");
    expect(carrierFlag("ZIMU")).toBe("\u{1F1EE}\u{1F1F1}");
  });

  it("is case insensitive", () => {
    expect(carrierFlag("mscu")).toBe(carrierFlag("MSCU"));
  });

  it("returns empty string for a carrier it does not know", () => {
    expect(carrierFlag("ZZZU")).toBe("");
  });
});

describe("regionFromCode", () => {
  it("maps country prefixes onto the port-picker taxonomy", () => {
    expect(regionFromCode("NGAPP")).toBe("West Africa");
    expect(regionFromCode("KEMBA")).toBe("East Africa");
    expect(regionFromCode("DEHAM")).toBe("Europe");
    expect(regionFromCode("CNSHA")).toBe("Asia Pacific");
    expect(regionFromCode("USNYC")).toBe("Americas");
  });

  it("files the port countries the map originally missed", () => {
    expect(regionFromCode("CVRAI")).toBe("West Africa"); // Cape Verde
    expect(regionFromCode("MRNBO")).toBe("West Africa"); // Mauritania
    expect(regionFromCode("NENIM")).toBe("West Africa"); // Niger
    expect(regionFromCode("BIKEM")).toBe("East Africa"); // Burundi
    expect(regionFromCode("SOMED")).toBe("East Africa"); // Somalia
    expect(regionFromCode("KMMOR")).toBe("East Africa"); // Comoros
    expect(regionFromCode("ZWLAD")).toBe("South Africa"); // Zimbabwe
    expect(regionFromCode("MWLBY")).toBe("South Africa"); // Malawi
    expect(regionFromCode("MUPLE")).toBe("South Africa"); // Mauritius
    expect(regionFromCode("SZSYY")).toBe("South Africa"); // Seychelles
    expect(regionFromCode("CDKIB")).toBe("Other"); // DRC: no natural bucket
    expect(regionFromCode("GLGOH")).toBe("Other"); // Greenland
  });

  it("puts an unmapped country in Other rather than misfiling it as Europe", () => {
    // Regression guard: the fallback used to be "Europe", which filed
    // Mauritius, Seychelles, Zimbabwe, Congo and others under a region they have
    // nothing to do with.
    expect(regionFromCode("ZZZZ")).toBe("Other");
  });

  it("keeps Other as a real, always-present group", () => {
    expect(PORT_REGIONS).toContain("Other");
    expect(PORT_REGIONS[PORT_REGIONS.length - 1]).toBe("Other");
  });
});

describe("referenceFromDto", () => {
  it("merges platform identity with local presentation supplements", () => {
    const ref = referenceFromDto(DTO);

    expect(ref.ports).toHaveLength(2);
    expect(ref.ports[0]).toMatchObject({
      code: "NGAPP",
      name: "Apapa (Lagos)",
      country: "Nigeria",
      flag: "\u{1F1F3}\u{1F1EC}",
      region: "West Africa",
    });
  });

  it("attaches physical container weights the platform does not send", () => {
    const ref = referenceFromDto(DTO);
    const fortyHc = ref.containerTypes.find(c => c.code === "40HC");

    expect(fortyHc).toMatchObject({
      name: "40' High Cube",
      tareKg: CONTAINER_SPECS["40HC"].tareKg,
      maxPayloadKg: CONTAINER_SPECS["40HC"].maxPayloadKg,
    });
  });

  it("keeps carrier code as the identity used to filter rates", () => {
    expect(referenceFromDto(DTO).carriers.map(c => c.code)).toEqual([
      "MSCU",
      "ZIMU",
    ]);
  });

  it("labels airport flags from the country field, never the IATA code", () => {
    // Regression guard: deriving from "LOS" yields Laos, not Nigeria.
    const ref = referenceFromDto(DTO);
    expect(ref.airports.find(a => a.code === "LOS")?.flag).toBe(
      "\u{1F1F3}\u{1F1EC}"
    );
    expect(ref.airports.find(a => a.code === "NBO")?.flag).toBe(
      "\u{1F1F0}\u{1F1EA}"
    );
  });

  it("treats the commodity code as the HS code", () => {
    expect(referenceFromDto(DTO).commodities[0]).toEqual({
      code: "8471",
      name: "Computers",
      hs: "8471",
    });
  });

  it("sorts ports and carriers for stable dropdown order", () => {
    const ref = referenceFromDto({
      ...DTO,
      ports: [
        { code: "NLRTM", name: "Rotterdam" },
        { code: "NGAPP", name: "Apapa (Lagos)" },
      ],
      carriers: [
        { code: "ZIMU", name: "ZIM" },
        { code: "MSCU", name: "MSC" },
      ],
    });

    expect(ref.ports.map(p => p.code)).toEqual(["NGAPP", "NLRTM"]);
    expect(ref.carriers.map(c => c.name)).toEqual(["MSC", "ZIM"]);
  });

  it("drops entries missing a code or a name", () => {
    const ref = referenceFromDto({
      ...DTO,
      carriers: [
        { code: "MSCU", name: "MSC" },
        { code: "", name: "Nameless" },
        { code: "XXXX", name: "" },
      ],
    });

    expect(ref.carriers).toHaveLength(1);
  });

  it("falls back to known container specs when the platform omits them", () => {
    const ref = referenceFromDto({ ...DTO, container_types: [] });

    expect(ref.containerTypes.length).toBe(Object.keys(CONTAINER_SPECS).length);
    expect(ref.containerTypes.find(c => c.code === "40HC")?.tareKg).toBe(4000);
  });

  it("falls back to the standard incoterm list when the platform omits them", () => {
    expect(referenceFromDto({ ...DTO, incoterms: [] }).incoterms).toContain(
      "FOB"
    );
  });

  it("tolerates a missing or empty payload without inventing entries", () => {
    expect(referenceFromDto(null).ports).toEqual([]);
    expect(referenceFromDto(undefined).carriers).toEqual([]);
    expect(referenceFromDto({ ...DTO, ports: [] }).ports).toEqual([]);
  });
});

describe("lookups", () => {
  it("groups ports into every region, including empty ones", () => {
    const grouped = portsByRegion(referenceFromDto(DTO).ports);

    expect(grouped.get("West Africa")).toHaveLength(1);
    expect(grouped.get("Europe")).toHaveLength(1);
    expect(grouped.get("South Africa")).toEqual([]);
  });

  it("finds a port by code", () => {
    const { ports } = referenceFromDto(DTO);
    expect(portByCode(ports, "NGAPP")?.name).toBe("Apapa (Lagos)");
    expect(portByCode(ports, "ZZZZ")).toBeUndefined();
  });

  it("resolves container weights for VGM from the static specs", () => {
    expect(containerByCode("40HC")).toMatchObject({
      tareKg: 4000,
      maxPayloadKg: 26680,
    });
  });

  it("falls back to a default spec for an unknown code so VGM still has a weight", () => {
    const unknown = containerByCode("NOPE");
    expect(unknown.code).toBe("NOPE");
    expect(unknown.tareKg).toBe(DEFAULT_CONTAINER_SPEC.tareKg);
  });

  it("prefers the hydrated entry when present", () => {
    const hydrated = referenceFromDto(DTO).containerTypes;
    expect(findContainerType(hydrated, "40HC").name).toBe("40' High Cube");
    expect(findContainerType(hydrated, "ZZZZ").tareKg).toBeGreaterThan(0);
  });
});

describe("EMPTY_REFERENCE_DATA", () => {
  it("is the degraded state used before hydration", () => {
    expect(EMPTY_REFERENCE_DATA.ports).toEqual([]);
    expect(EMPTY_REFERENCE_DATA.incoterms).toEqual([]);
  });
});
