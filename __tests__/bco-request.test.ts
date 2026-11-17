import {
  requestInfoSchema,
  commodityInfoSchema,
  shippingInfoSchema,
  serviceInfoSchema,
  freightForwarderSchema,
} from "../lib/validations/bco-request";
import type {
  RequestInfoData,
  CommodityInfoData,
  ShippingInfoData,
  ServiceInfoData,
  FreightForwarderData,
} from "../lib/validations/bco-request";

const validRequestInfo = {
  origin_port: "NLRTM",
  destination_port: "USNYC",
  shipper: "Shipper Inc.",
  consignee: "Consignee Ltd.",
  shipment_type: "Full Container Load",
  shipment_mode: "Sea",
};

describe("requestInfoSchema", () => {
  it("validates complete request info data", () => {
    const result = requestInfoSchema.parse(validRequestInfo);
    expect(result).toEqual(validRequestInfo);
  });

  it("rejects missing origin_port", () => {
    expect(() =>
      requestInfoSchema.parse({ ...validRequestInfo, origin_port: "" })
    ).toThrow();
  });

  it("rejects missing destination_port", () => {
    expect(() =>
      requestInfoSchema.parse({ ...validRequestInfo, destination_port: "" })
    ).toThrow();
  });

  it("rejects missing shipper", () => {
    expect(() =>
      requestInfoSchema.parse({ ...validRequestInfo, shipper: "" })
    ).toThrow();
  });

  it("validates shipment_type accepts single character", () => {
    const result = requestInfoSchema.parse({
      ...validRequestInfo,
      shipment_type: "A",
    });
    expect(result.shipment_type).toBe("A");
  });

  it("validates shipment_mode min length", () => {
    expect(() =>
      requestInfoSchema.parse({ ...validRequestInfo, shipment_mode: "" })
    ).toThrow();
  });
});

describe("commodityInfoSchema", () => {
  it("validates complete commodity info with one commodity", () => {
    const result = commodityInfoSchema.parse({
      commodities: [
        {
          type: "Box",
          weight: "100",
          value: "500",
          description: "General cargo",
        },
      ],
    });
    expect(result.commodities).toHaveLength(1);
  });

  it("validates commodity info with multiple commodities", () => {
    const result = commodityInfoSchema.parse({
      commodities: [
        { type: "Box", weight: "100", value: "500", description: "A" },
        { type: "Crate", weight: "200", value: "800", description: "B" },
      ],
    });
    expect(result.commodities).toHaveLength(2);
  });

  it("rejects empty commodities array", () => {
    expect(() => commodityInfoSchema.parse({ commodities: [] })).toThrow();
  });

  it("validates single commodity with minimal fields", () => {
    const result = commodityInfoSchema.parse({
      commodities: [{ type: "Box", weight: "1", value: "1", description: "1" }],
    });
    expect(result.commodities).toHaveLength(1);
  });
});

describe("shippingInfoSchema", () => {
  it("validates complete shipping info", () => {
    const result = shippingInfoSchema.parse({
      bl_number: "BL123456",
      container_numbers: ["CONTAINER001"],
      shipping_line: "Maersk",
      vessel_name: "MV Test",
    });
    expect(result.bl_number).toBe("BL123456");
    expect(result.container_numbers).toEqual(["CONTAINER001"]);
  });

  it("rejects empty container_numbers array", () => {
    expect(() =>
      shippingInfoSchema.parse({
        bl_number: "BL123456",
        container_numbers: [],
        shipping_line: "Maersk",
        vessel_name: "MV Test",
      })
    ).toThrow();
  });

  it("validates with multiple container numbers", () => {
    const result = shippingInfoSchema.parse({
      bl_number: "BL123456",
      container_numbers: ["CONTAINER001", "CONTAINER002"],
      shipping_line: "Maersk",
      vessel_name: "MV Test",
    });
    expect(result.container_numbers).toHaveLength(2);
  });
});

describe("serviceInfoSchema", () => {
  it("validates complete service info", () => {
    const result = serviceInfoSchema.parse({
      requiredServices: ["Customs Clearance", "Insurance"],
      origin: "NLRTM",
      bcoShipment: "Standard",
      bcoCompanyName: "Test Company",
      contactPersonEmail: "test@example.com",
    });
    expect(result.requiredServices).toHaveLength(2);
    expect(result.contactPersonEmail).toBe("test@example.com");
  });

  it("rejects invalid email format", () => {
    expect(() =>
      serviceInfoSchema.parse({
        requiredServices: ["Customs Clearance"],
        origin: "NLRTM",
        bcoShipment: "Standard",
        bcoCompanyName: "Test Company",
        contactPersonEmail: "not-an-email",
      })
    ).toThrow();
  });

  it("validates with single service", () => {
    const result = serviceInfoSchema.parse({
      requiredServices: ["Customs Clearance"],
      origin: "NLRTM",
      bcoShipment: "Standard",
      bcoCompanyName: "Test Company",
      contactPersonEmail: "test@example.com",
    });
    expect(result.requiredServices).toHaveLength(1);
  });
});

describe("freightForwarderSchema", () => {
  it("validates complete freight forwarder data", () => {
    const result = freightForwarderSchema.parse({
      selectedCountry: "NL",
      freightForwarders: ["Forwarder A", "Forwarder B"],
    });
    expect(result.selectedCountry).toBe("NL");
    expect(result.freightForwarders).toHaveLength(2);
  });

  it("validates with single freight forwarder as string", () => {
    const result = freightForwarderSchema.parse({
      selectedCountry: "US",
      freightForwarders: ["FFWD"],
    });
    expect(result.freightForwarders).toEqual(["FFWD"]);
  });

  it("validates with freight forwarder as number", () => {
    const result = freightForwarderSchema.parse({
      selectedCountry: "DE",
      freightForwarders: [123],
    });
    expect(result.freightForwarders).toEqual([123]);
  });

  it("rejects empty freight forwarder selection", () => {
    expect(() =>
      freightForwarderSchema.parse({
        selectedCountry: "FR",
        freightForwarders: [],
      })
    ).toThrow();
  });
});
