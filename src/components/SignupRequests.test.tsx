import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignupRequests } from "./SignupRequests";
import { I18nProvider } from "@/lib/i18n";

const mocks = vi.hoisted(() => ({ update: vi.fn(), eq: vi.fn(), select: vi.fn(), invalidate: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ update: mocks.update }) } }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
  useQuery: () => ({ data: [{ user_id: "new-member", name: "Nieuw lid", email: "lid@example.test", status: "pending", created_at: "2026-11-08T08:00:00Z" }] }),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("new member decisions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const chain = { eq: mocks.eq, select: mocks.select };
    mocks.update.mockReturnValue(chain);
    mocks.eq.mockReturnValue(chain);
    mocks.select.mockResolvedValue({ data: [{ user_id: "new-member" }], error: null });
  });
  it.each([ ["Goedkeuren", "approved"], ["Afwijzen", "rejected"] ])("%s records a decision only for the pending applicant", async (button, status) => {
    render(<I18nProvider><SignupRequests /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: button }));
    await waitFor(() => expect(mocks.invalidate).toHaveBeenCalled());
    expect(mocks.update).toHaveBeenCalledWith({ status });
    expect(mocks.eq).toHaveBeenCalledWith("user_id", "new-member");
    expect(mocks.eq).toHaveBeenCalledWith("status", "pending");
  });
  it("prevents a second decision while the first is being saved", () => {
    mocks.select.mockReturnValue(new Promise(() => {}));
    render(<I18nProvider><SignupRequests /></I18nProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Goedkeuren" }));
    fireEvent.click(screen.getByRole("button", { name: "Afwijzen" }));
    expect(mocks.update).toHaveBeenCalledTimes(1);
  });
});