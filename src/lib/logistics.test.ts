import { describe, expect, it } from "vitest";
import { carpoolEmailHref, validCarpoolPost, validHostFamily } from "./logistics";

describe("carpool email recipient", () => {
  it("addresses the chosen fellow traveller, never a default manager", () => {
    const href = carpoolEmailHref("  medereiziger@example.com  ", "Concert & repetitie", "Hoi! Ik rijd mee.");
    expect(href).toBe("mailto:medereiziger%40example.com?subject=Carpool%3A%20Concert%20%26%20repetitie&body=Hoi!%20Ik%20rijd%20mee.");
    expect(carpoolEmailHref("", "Concert", "Hoi")).toBeNull();
  });

  it("does not open an email with an invalid address or empty message", () => {
    expect(carpoolEmailHref("geen-adres", "Concert", "Hoi")).toBeNull();
    expect(carpoolEmailHref("medereiziger@example.com?bcc=other@example.com", "Concert", "Hoi")).toBeNull();
    expect(carpoolEmailHref("medereiziger@example.com", "Concert", "  ")).toBeNull();
  });
});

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
