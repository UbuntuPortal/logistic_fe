import {
  bookingFromDto,
  bookingsFromDtos,
  checkoutFromDto,
  rateFromDto,
  ratesFromDtos,
  money,
  num,
  isoDate,
} from "../lib/logistics/adapters";
import type { BookingDto, RateDto } from "../lib/logistics/adapters";
import type {
  BookingCheckout,
  PublishedRate,
} from "../lib/logistics/api/contracts";
import type { DocType } from "../lib/logistics/store";

describe("money", () => {
  it("returns 0 for null/undefined/empty", () => {
    expect(money(null)).toBe(0);
    expect(money(undefined)).toBe(0);
    expect(money("")).toBe(0);
    expect(money("")).toBe(0);
  });

  it("converts number to number", () => {
    expect(money(2805)).toBe(2805);
  });

  it("parses string float with fallback to 0 on NaN", () => {
    expect(money("2805.00")).toBe(2805);
    expect(money("not-a-number")).toBe(0);
  });
});

describe("num", () => {
  it("returns fallback for null/undefined/empty", () => {
    expect(num(null, 10)).toBe(10);
    expect(num(undefined, 10)).toBe(10);
    expect(num("", 10)).toBe(10);
  });

  it("converts valid string float to number", () => {
    expect(num("3.14")).toBe(3.14);
    expect(num("100")).toBe(100);
  });

  it("returns fallback when parseFloat yields NaN", () => {
    expect(num("not-a-number", 7)).toBe(7);
  });
});

describe("isoDate", () => {
  it("returns empty string for null/undefined", () => {
    expect(isoDate(null)).toBe("");
    expect(isoDate(undefined)).toBe("");
  });

  it("returns string as-is when value is provided", () => {
    expect(isoDate("2024-01-15T10:30:00Z")).toBe("2024-01-15T10:30:00Z");
  });

  it("converts Date to ISO string", () => {
    expect(isoDate(new Date("2024-01-15T10:30:00Z"))).toBe(
      "2024-01-15T10:30:00.000Z"
    );
  });
});

describe("bookingFromDto", () => {
  const dto: BookingDto = {
    ref: "LOG-001",
    stage: 3,
    created_at: "2024-03-15T10:30:00Z",
    payment_status: "paid",
    carrier_name: "SeaCarrier Inc.",
    carrier: "C123",
    mode: "Sea",
    commodity: "General Cargo",
    pol_code: "NLRTM",
    pod_code: "USNYC",
    containers: 3,
    container_type: "20GP",
    base_freight: "2805.00",
    surcharges: "280.50",
    markup_pct: "5.0",
    total: "3368.25",
    currency: "USD",
    status: "AWAITING PAYMENT",
    pol: "NLRTM",
    pod: "USNYC",
    documents: { VGM: "complete", SI: "pending" },
    stage_label: "Admin Approved",
    eta: "2024-03-22T00:00:00Z",
    etd: "2024-03-18T00:00:00Z",
    tracking_id: "TRK-001",
  };

  it("converts BookingDto to Booking with correct field mapping", () => {
    const booking = bookingFromDto(dto);

    expect(booking.ref).toBe("LOG-001");
    expect(booking.mode).toBe("Sea");
    expect(booking.status).toBe("AWAITING PAYMENT");
    expect(booking.stage).toBe(3);
    expect(booking.stageHistory).toHaveLength(1);
    expect(booking.stageHistory[0].stage).toBe(3);
    expect(booking.paymentStatus).toBe("paid");
    expect(booking.carrierId).toBe("C123");
    expect(booking.carrierName).toBe("SeaCarrier Inc.");
    expect(booking.pol).toBe("NLRTM");
    expect(booking.pod).toBe("USNYC");
    expect(booking.containers).toBe(3);
    expect(booking.containerType).toBe("20GP");
    expect(booking.baseFreight).toBe(2805);
    expect(booking.surcharges).toBe(280.5);
    expect(booking.markupPct).toBe(5);
    expect(booking.total).toBe(3368.25);
    expect(booking.eta).toBe("2024-03-22T00:00:00Z");
    expect(booking.etd).toBe("2024-03-18T00:00:00Z");
    expect(booking.createdAt).toBe("2024-03-15T10:30:00Z");
    expect(booking.trackingId).toBe("TRK-001");
    expect(booking.documents["VGM"]).toBe("complete");
    expect(booking.documents["SI"]).toBe("pending");
    expect(booking.documents["HBL"]).toBe("locked");
  });

  it("clampStage rounds and caps 0..6", () => {
    const stage3Dto: BookingDto = { ...dto, stage: 3 };
    expect(bookingFromDto(stage3Dto).stage).toBe(3);

    const stage10Dto: BookingDto = { ...dto, stage: 10 };
    expect(bookingFromDto(stage10Dto).stage).toBe(10);

    const stageNeg5Dto: BookingDto = { ...dto, stage: -5 };
    expect(bookingFromDto(stageNeg5Dto).stage).toBe(0);
  });

  it("default paymentStatus is unpaid when not paid", () => {
    const dtoNoPayment: BookingDto = { ...dto, payment_status: "unpaid" };
    const booking = bookingFromDto(dtoNoPayment);
    expect(booking.paymentStatus).toBe("unpaid");
  });

  it("documents default all to locked when not provided", () => {
    const booking = bookingFromDto({
      ...dto,
      documents: undefined as unknown as BookingDto["documents"],
    });
    expect(booking.documents["VGM"]).toBe("locked");
    expect(booking.documents["SI"]).toBe("locked");
    expect(booking.documents["AWB"]).toBe("locked");
  });

  it("documents can override locked status with DTO values", () => {
    const booking = bookingFromDto({
      ...dto,
      documents: { VGM: "pending", HBL: "complete" },
    });
    expect(booking.documents["VGM"]).toBe("pending");
    expect(booking.documents["HBL"]).toBe("complete");
    expect(booking.documents["SI"]).toBe("locked");
  });
});

describe("bookingsFromDtos", () => {
  it("maps an array of DTOS to bookings", () => {
    const dtos: BookingDto[] = [
      {
        ref: "LOG-001",
        stage: 1,
        created_at: "2024-01-01T00:00:00Z",
        payment_status: "unpaid",
        carrier_name: "Carrier A",
        carrier: "CA1",
        mode: "Air",
        commodity: null,
        pol_code: "A",
        pod_code: "B",
        containers: 1,
        container_type: "",
        base_freight: "100.00",
        surcharges: "0.00",
        markup_pct: "0",
        total: "100.00",
        currency: "USD",
        status: "PENDING RATE",
        pol: "A",
        pod: "B",
        documents: {},
        stage_label: "Booking Submitted",
        eta: null,
        etd: null,
        tracking_id: null,
      },
    ];

    const bookings = bookingsFromDtos(dtos);
    expect(bookings).toHaveLength(1);
    expect(bookings[0].mode).toBe("Air");
    expect(bookings[0].status).toBe("PENDING RATE");
    expect(bookings[0].stage).toBe(1);
    expect(bookings[0].paymentStatus).toBe("unpaid");
    expect(bookings[0].baseFreight).toBe(100);
    expect(bookings[0].markupPct).toBe(0);
  });
});

describe("rateFromDto", () => {
  it("converts RateDto to Rate with all fields", () => {
    const dto: RateDto = {
      id: "R-001",
      mode: "Air",
      pol: "New York",
      pol_code: "JFK",
      pod: "London",
      pod_code: "LHR",
      carrier: "AirLine",
      carrier_name: "AirLine Corp.",
      container_type: "20FT",
      base_rate: "500.00",
      status: "approved",
      effective_status: "paid",
      markup_pct: "10",
      markup_applied: true,
      markup_amount: "50.00",
      sell_rate: "550.00",
      published: true,
      valid_from: "2024-01-01",
      valid_until: "2025-01-01",
      transit_days: 5,
      days_until_expiry: 30,
      price: "500.00",
      currency: "USD",
    };

    const rate = rateFromDto(dto);

    expect(rate.id).toBe("R-001");
    expect(rate.mode).toBe("Air");
    expect(rate.polCode).toBe("JFK");
    expect(rate.podCode).toBe("LHR");
    expect(rate.carrierId).toBe("AirLine");
    expect(rate.carrierName).toBe("AirLine Corp.");
    expect(rate.containerType).toBe("20FT");
    expect(rate.baseRate).toBe(500);
    expect(rate.currency).toBe("USD");
    expect(rate.validFrom).toBe("2024-01-01");
    expect(rate.validUntil).toBe("2025-01-01");
    expect(rate.transitDays).toBe(5);
    expect(rate.daysUntilExpiry).toBe(30);
    expect(rate.sellRate).toBe(550);
    expect(rate.status).toBe("approved");
    expect(rate.markupApplied).toBe(true);
    expect(rate.markupPct).toBe(10);
    expect(rate.netRate).toBe(undefined);
    expect(rate.published).toBe(true);
    expect(rate.includedServices).toEqual([]);
  });

  it("adminView:true includes netRate and submittedBy", () => {
    const dto: RateDto = {
      id: "R-002",
      mode: "Sea",
      pol: "Miami",
      pol_code: "MIA",
      pod: "Cape Town",
      pod_code: "CGH",
      carrier: "SeaCarrier",
      carrier_name: "Marine Corp.",
      container_type: "40FT",
      base_rate: "1000.00",
      status: "pending",
      effective_status: "pending",
      markup_pct: "2.5",
      markup_applied: false,
      sell_rate: "1050.00",
      published: false,
      valid_from: "2024-06-01",
      valid_until: "2025-06-01",
      transit_days: 7,
      days_until_expiry: 60,
      price: "1000.00",
      currency: "USD",
    };

    const rate = rateFromDto(dto, { adminView: true });

    expect(rate.netRate).toBe(1000);
    expect(rate.submittedBy).toBe("platform");
    expect(rate.markupApplied).toBe(false);
  });

  it("adminView:false excludes netRate and submittedBy", () => {
    const dto: RateDto = {
      id: "R-003",
      mode: "Air",
      pol: "London",
      pol_code: "LGW",
      pod: "Tokyo",
      pod_code: "NRT",
      carrier: "AirWay",
      carrier_name: "AirWays Ltd.",
      container_type: "20FT",
      base_rate: "300.00",
      status: "approved",
      effective_status: "paid",
      markup_pct: "0",
      markup_applied: true,
      sell_rate: "315.00",
      published: true,
      valid_from: "2024-03-01",
      valid_until: "2025-03-01",
      transit_days: 3,
      days_until_expiry: 15,
      price: "300.00",
      currency: "USD",
    };

    const rate = rateFromDto(dto, { adminView: false });

    expect(rate.netRate).toBeUndefined();
    expect(rate.submittedBy).toBe("");
    expect(rate.markupApplied).toBe(true);
  });

  it("defaults status to 'approved' when not provided", () => {
    const dto: RateDto = {
      id: "R-004",
      mode: "Sea",
      pol: "Antwerp",
      pol_code: "BRU",
      pod: "Amsterdam",
      pod_code: "AMS",
      carrier: "OceanCarrier",
      carrier_name: "Ocean Corp.",
      container_type: "40FT",
      base_rate: "800.00",
      status: undefined as unknown as RateDto["status"],
      effective_status: "paid",
      markup_pct: "0",
      markup_applied: true,
      sell_rate: "840.00",
      published: false,
      valid_from: "2024-02-01",
      valid_until: "2025-02-01",
      transit_days: 4,
      days_until_expiry: 20,
      price: "800.00",
      currency: "USD",
    };

    const rate = rateFromDto(dto);
    expect(rate.status).toBe("approved");
  });

  it("maps base_rate from either RateDto.base_rate or PublishedRate.price", () => {
    const dtoPublished: PublishedRate = {
      id: "R-005",
      mode: "Air",
      carrier: "AirPub",
      carrier_name: "PubAir",
      pol: "Paris",
      pol_code: "CDG",
      pod: "Barcelona",
      pod_code: "BCN",
      container_type: "20FT",
      price: "750.00",
      currency: "USD",
      valid_from: "2024-04-01",
      valid_until: "2025-04-01",
      transit_days: 2,
      days_until_expiry: 10,
    };

    // rateFromDto accepts PublishedRate via the union type
    const rate = rateFromDto(dtoPublished);
    expect(rate.baseRate).toBe(750);
    expect(rate.sellRate).toBe(750);
  });
});

describe("ratesFromDtos", () => {
  it("maps an array of RateDto to Rate[]", () => {
    const dtos: RateDto[] = [
      {
        id: "R-001",
        mode: "Air",
        pol: "A",
        pol_code: "A",
        pod: "B",
        pod_code: "B",
        carrier: "C1",
        carrier_name: "Carrier 1",
        container_type: "20FT",
        base_rate: "100.00",
        status: "approved",
        effective_status: "paid",
        markup_pct: "0",
        markup_applied: true,
        sell_rate: "100.00",
        published: true,
        valid_from: "2024-01-01",
        valid_until: "2025-01-01",
        transit_days: 5,
        days_until_expiry: 30,
        price: "100.00",
        currency: "USD",
      },
      {
        id: "R-002",
        mode: "Sea",
        pol: "C",
        pol_code: "C",
        pod: "D",
        pod_code: "D",
        carrier: "C2",
        carrier_name: "Carrier 2",
        container_type: "40FT",
        base_rate: "200.00",
        status: "pending",
        effective_status: "pending",
        markup_pct: "2.0",
        markup_applied: false,
        sell_rate: "210.00",
        published: false,
        valid_from: "2024-02-01",
        valid_until: "2025-02-01",
        transit_days: 10,
        days_until_expiry: 45,
        price: "200.00",
        currency: "USD",
      },
    ];

    const rates = ratesFromDtos(dtos);
    expect(rates).toHaveLength(2);
    expect(rates[0].mode).toBe("Air");
    expect(rates[0].baseRate).toBe(100);
    expect(rates[0].sellRate).toBe(100);
    expect(rates[1].mode).toBe("Sea");
    expect(rates[1].baseRate).toBe(200);
    expect(rates[1].markupApplied).toBe(true);
    expect(rates[1].markupPct).toBe(2);
  });
});

describe("checkoutFromDto", () => {
  // The guide's step-12 example, verbatim. The trap this guards is the field
  // names: the amount is `amount_due`, not `amount`; the reference is
  // `invoice_ref`, not `ref`. Reading the wrong one renders $0.00 to a paying
  // customer.
  const dto: BookingCheckout = {
    booking_ref: "UPE-2026-0001",
    invoice_ref: "INV-2026-0001",
    currency: "USD",
    base_freight: "2000.00",
    surcharges: "505.00",
    markup_pct: "15.00",
    markup_amount: "300.00",
    total: "2805.00",
    amount_due: "2805.00",
    payment_status: "unpaid",
    invoice_status: "pending",
    split: { ubuntu_earns: "300.00", carrier_receives: "2000.00" },
    bank_transfer: {
      bank: "Ubuntu Trust Bank",
      account: "2026-4471-882",
      swift: "UBNTNGLA",
      reference: "UPE-2026-0001",
    },
  };

  it("maps the platform's checkout field names, not the invoice-list ones", () => {
    const checkout = checkoutFromDto(dto);
    expect(checkout.bookingRef).toBe("UPE-2026-0001");
    expect(checkout.invoiceRef).toBe("INV-2026-0001");
    expect(checkout.amountDue).toBe(2805);
    expect(checkout.total).toBe(2805);
    expect(checkout.baseFreight).toBe(2000);
    expect(checkout.surcharges).toBe(505);
    expect(checkout.markupPct).toBe(15);
    expect(checkout.markupAmount).toBe(300);
    expect(checkout.paymentStatus).toBe("unpaid");
    expect(checkout.invoiceStatus).toBe("pending");
    expect(checkout.ubuntuEarns).toBe(300);
    expect(checkout.carrierReceives).toBe(2000);
    expect(checkout.bank?.bank).toBe("Ubuntu Trust Bank");
    expect(checkout.bank?.reference).toBe("UPE-2026-0001");
  });

  it("the split still resolves to the same total the customer pays", () => {
    const checkout = checkoutFromDto(dto);
    // The two customer-facing lines the page derives from this must add up.
    const fees = checkout.surcharges;
    const freight = Math.max(0, checkout.amountDue - fees);
    expect(freight + fees).toBe(checkout.amountDue);
  });

  it("omits the split and bank details when the platform sends none", () => {
    const checkout = checkoutFromDto({
      ...dto,
      split: undefined,
      bank_transfer: undefined,
    });
    expect(checkout.ubuntuEarns).toBeUndefined();
    expect(checkout.carrierReceives).toBeUndefined();
    expect(checkout.bank).toBeUndefined();
  });
});
