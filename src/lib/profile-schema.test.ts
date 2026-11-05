import { describe, expect, it } from "vitest";
import { ageFrom, isValidPhone, missingFields, needsYearlyCheck } from "./profile-schema";

describe("profile rules", () => {
  it("computes age from birth date", () => {
    expect(ageFrom("2008-06-15", new Date(2026, 5, 14))).toBe(17);
    expect(ageFrom("2008-06-15", new Date(2026, 5, 15))).toBe(18);
  });
  it("accepts +31 6 and +32 4 mobile numbers only", () => {
    expect(isValidPhone("+31 6 12345678")).toBe(true);
    expect(isValidPhone("+32 470 12 34 56")).toBe(true);
    expect(isValidPhone("+31 20 1234567")).toBe(false);
  });
  it("requires both rule agreements to be accepted", () => {
    const keys = missingFields({ agree_rules: false }).map((f) => f.key);
    expect(keys).toContain("agree_rules");
    expect(keys).toContain("agree_media");
    expect(keys).not.toContain("parent1_name");
  });
  it("asks for a yearly check from 1 August", () => {
    expect(needsYearlyCheck("2026-03-01", new Date(2026, 6, 31))).toBe(false);
    expect(needsYearlyCheck("2026-03-01", new Date(2026, 7, 1))).toBe(true);
    expect(needsYearlyCheck(null)).toBe(true);
  });
});
