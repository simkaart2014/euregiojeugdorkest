import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityLogistics } from "./ActivityLogistics";
import { I18nProvider } from "@/lib/i18n";

vi.mock("@/hooks/use-member", () => ({ useMember: () => ({ data: { user: { id: "member" }, isAdmin: false, isMember: true } }) }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: (options: { queryKey: string[] }) => {
    const data = options.queryKey[0] === "logistics-contacts"
      ? new Map([["other", { id: "other", name: "Sam Jansen", email: "sam@example.com", phone: "+32 400 00 00 00", city: "Genk" }]])
      : options.queryKey[0] === "carpool-posts"
        ? [{ id: "ride", user_id: "other", kind: "offer", seats: 2, departure: "Genk", notes: "" }]
        : options.queryKey[0] === "host-families"
          ? [{ id: "host", user_id: "other", kind: "offer", persons: 3, children: 1, notes: "" }]
          : [];
    return { data, isError: false };
  },
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

describe("carpool without AI", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("prepares both ride choices for sharing without any network request", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    render(<I18nProvider><ActivityLogistics activityId="activity" title="Concert" /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^Carpool$/ }));
    fireEvent.change(screen.getByLabelText(/Vertrekplaats/), { target: { value: "Maastricht" } });
    fireEvent.click(screen.getByRole("button", { name: "Bericht invullen" }));
    fireEvent.change(screen.getByLabelText("E-mailadres van je medereiziger"), { target: { value: "medereiziger@example.com" } });
    for (const choice of ["Ik zoek een rit", "Ik bied een rit aan"]) {
      fireEvent.click(screen.getByRole("button", { name: choice }));
      fireEvent.click(screen.getByRole("button", { name: "Bericht invullen" }));
      const href = screen.getByRole("link", { name: "Verstuur met e-mail" }).getAttribute("href");
      expect(href).toContain("mailto:medereiziger%40example.com");
      const whatsapp = screen.getByRole("link", { name: "Deel via WhatsApp" }).getAttribute("href");
      expect(whatsapp).toContain("https://wa.me/?text=");
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows fellow members' agreed contact details for a carpool", () => {
    render(<I18nProvider><ActivityLogistics activityId="activity" title="Concert" /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^Carpool$/ }));
    expect(screen.getByText("Sam Jansen · 2 vrije plaatsen")).toBeTruthy();
    expect(screen.getByRole("link", { name: "+32 400 00 00 00" }).getAttribute("href")).toBe("tel:+32 400 00 00 00");
    expect(screen.getByText(/Woonplaats: Genk/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "sam@example.com" }).getAttribute("href")).toBe("mailto:sam@example.com");
  });

  it("shows the same contact details for a host family", () => {
    render(<I18nProvider><ActivityLogistics activityId="activity" title="Concert" /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^Gastgezin$/ }));
    expect(screen.getByText("Sam Jansen")).toBeTruthy();
    expect(screen.getByText("3 gasten · 1 kinderen")).toBeTruthy();
    expect(screen.getByText(/Woonplaats: Genk/)).toBeTruthy();
  });
});
