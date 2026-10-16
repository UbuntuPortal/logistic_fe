import { usd, usd2, dt, dtTime, greeting } from "../lib/logistics/format";
import { vi } from "vitest";

describe("usd", () => {
  it("formats number with zero decimals", () => {
    expect(usd(0)).toBe("$0");
    expect(usd(100)).toBe("$100");
    expect(usd(1234.56)).toBe("$1,235");
    expect(usd(1234567.89)).toBe("$1,234,568");
  });

  it("groups thousands", () => {
    expect(usd(1000)).toBe("$1,000");
    expect(usd(999999)).toBe("$999,999");
  });
});

describe("usd2", () => {
  it("formats number with two decimals", () => {
    expect(usd2(0)).toBe("$0.00");
    expect(usd2(100)).toBe("$100.00");
    expect(usd2(1234.5)).toBe("$1,234.50");
    expect(usd2(1234.567)).toBe("$1,234.57");
  });

  it("groups thousands", () => {
    expect(usd2(1000)).toBe("$1,000.00");
    expect(usd2(1234567.891)).toBe("$1,234,567.89");
  });
});

describe("dt", () => {
  it("formats Date to short date string en-US", () => {
    expect(dt("2024-03-15T10:30:00Z")).toBe("Mar 15, 2024");
    expect(dt(new Date("2024-01-01"))).toBe("Jan 01, 2024");
  });
});

describe("dtTime", () => {
  it("formats Date to short date+time string en-US", () => {
    expect(dtTime("2024-03-15T10:30:00Z")).toMatch(
      /Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/
    );
    expect(dtTime("2024-01-15T10:30:00Z")).toMatch(/\d{2}:\d{2}/);
  });
});

describe("greeting", () => {
  it("returns Good morning before noon", () => {
    vi.spyOn(Date.prototype, "getHours").mockImplementation(() => 9);
    expect(greeting()).toBe("Good morning");
    vi.restoreAllMocks();
  });

  it("returns Good afternoon before 6pm", () => {
    vi.spyOn(Date.prototype, "getHours").mockImplementation(() => 14);
    expect(greeting()).toBe("Good afternoon");
    vi.restoreAllMocks();
  });

  it("returns Good evening after 6pm", () => {
    vi.spyOn(Date.prototype, "getHours").mockImplementation(() => 19);
    expect(greeting()).toBe("Good evening");
    vi.restoreAllMocks();
  });
});
