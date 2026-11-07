import { describe, expect, it } from "vitest";
import { absenceState, canDecideAbsence } from "./absences";

describe("Absence review rules", () => {
  it("requires a nonblank rejection reason", () => {
    expect(canDecideAbsence("pending", "rejected", " \n ")).toBe(false);
    expect(canDecideAbsence("pending", "rejected", "Aanwezigheid is nodig voor het concert")).toBe(true);
  });
  it("does not review completed requests again", () => {
    expect(canDecideAbsence("rejected", "approved")).toBe(false);
    expect(canDecideAbsence("approved", "rejected", "Reden")).toBe(false);
    expect(canDecideAbsence("pending", "approved")).toBe(true);
  });
  it("distinguishes no request, waiting, approval and rejection", () => {
    expect(absenceState()).toBe("none");
    expect(absenceState({ status: "pending" })).toBe("pending");
    expect(absenceState({ status: "approved" })).toBe("approved");
    expect(absenceState({ status: "rejected" })).toBe("rejected");
  });
});