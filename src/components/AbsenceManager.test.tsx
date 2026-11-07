import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AbsenceManager } from "./AbsenceManager";
import { I18nProvider } from "@/lib/i18n";

const mocks = vi.hoisted(() => ({ update: vi.fn(), invalidateQueries: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ update: mocks.update }) } }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mocks.invalidateQueries }),
  useQuery: () => ({ isPending: false, isError: false, data: [{
    id: "request-1", status: "pending", reason: "Examen", created_at: "2026-11-07T10:00:00Z",
    rejection_reason: null, decided_at: null,
    activities: { title: "Repetitie", starts_at: "2026-11-21T12:00:00Z" },
    profiles: { first_name: "Test", last_name: "Lid" },
  }] }),
}));

describe("Manager rejection", () => {
  beforeEach(() => vi.clearAllMocks());
  it("opens the rejection dialog without saving and requires a reason before enabling confirmation", () => {
    render(<I18nProvider><AbsenceManager /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Afwijzen", exact: true }));
    const confirm = screen.getByRole("button", { name: "Afwijzing bevestigen" });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "  " } });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "De generale repetitie is noodzakelijk." } });
    expect(confirm).toBeEnabled();
    expect(mocks.update).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Annuleren" }));
    expect(mocks.update).not.toHaveBeenCalled();
  });
});