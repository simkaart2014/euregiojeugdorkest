import { describe, expect, it } from "vitest";
import { contributionSchoolYears, schoolYearLabel, schoolYearStart } from "./school-year";

describe("contribution school years", () => {
  it("uses the starting year, not the calendar year, through August", () => {
    expect(schoolYearStart(new Date(2027, 0, 1))).toBe(2026);
    expect(schoolYearStart(new Date(2027, 7, 31))).toBe(2026);
    expect(schoolYearStart(new Date(2027, 8, 1))).toBe(2027);
  });

  it("represents both years of a school year", () => {
    expect(schoolYearLabel(2026)).toBe("2026–2027");
  });

  it("offers two previous school years, the current one and the next one", () => {
    expect(contributionSchoolYears(new Date(2027, 1, 15))).toEqual([2024, 2025, 2026, 2027]);
  });
});