import { cn } from "../lib/utils";

describe("cn", () => {
  it("combines different class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("removes duplicate Tailwind classes via twMerge", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
