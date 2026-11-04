import { describe, expect, it } from "vitest";
import { buildIcs, googleCalendarUrl } from "./calendar";

const ev = {
  id: "a1", title: "Repetitie", starts_at: "2026-11-10T18:30:00.000Z", ends_at: "2026-11-10T21:00:00.000Z",
  location_name: "Muziekschool", location_address: "Markt 1, Maastricht", description: "Neem je partij mee",
};

describe("calendar", () => {
  it("includes title, start/end, location and info in the ICS", () => {
    const ics = buildIcs([ev]);
    expect(ics).toContain("SUMMARY:Repetitie");
    expect(ics).toContain("DTSTART:20261110T183000Z");
    expect(ics).toContain("DTEND:20261110T210000Z");
    expect(ics).toContain("LOCATION:Muziekschool\\, Markt 1\\, Maastricht");
    expect(ics).toContain("DESCRIPTION:Neem je partij mee");
    expect(ics).toContain("UID:a1@euregiojeugdorkest.com");
  });
  it("builds a Google link with the dates", () => {
    expect(googleCalendarUrl(ev)).toContain("dates=20261110T183000Z%2F20261110T210000Z");
  });
});
