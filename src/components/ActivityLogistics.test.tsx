import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityLogistics } from "./ActivityLogistics";
import { I18nProvider } from "@/lib/i18n";

vi.mock("@/hooks/use-member", () => ({ useMember: () => ({ data: { user: { id: "member" }, isAdmin: false } }) }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({ data: [], isError: false }),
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
});