import { describe, expect, it } from "vitest";
import { validCarpoolPost, validHostFamily } from "./logistics";

describe("carpool registration", () => {
  it("requires at least one person and a departure place", () => {
    expect(validCarpoolPost(1, "Maastricht")).toBe(true);
    expect(validCarpoolPost(0, "Maastricht")).toBe(false);
    expect(validCarpoolPost(2, "  ")).toBe(false);
  });
});

describe("host family registration", () => {
  it("requires at least one guest", () => {
    expect(validHostFamily(1, 0)).toBe(true);
    expect(validHostFamily(0, 0)).toBe(false);
  });

  it("keeps the number of children within the total number of guests", () => {
    expect(validHostFamily(4, 2)).toBe(true);
    expect(validHostFamily(2, 3)).toBe(false);
    expect(validHostFamily(2, -1)).toBe(false);
  });
});
