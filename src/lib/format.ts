import type { Lang } from "./i18n";

const loc = (l: Lang) => (l === "nl" ? "nl-NL" : "en-GB");

export const fmtDate = (iso: string, l: Lang) =>
  new Date(iso).toLocaleDateString(loc(l), { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const fmtTime = (iso: string, l: Lang) =>
  new Date(iso).toLocaleTimeString(loc(l), { hour: "2-digit", minute: "2-digit" });

export const fmtDay = (iso: string, l: Lang) => ({
  day: new Date(iso).getDate(),
  month: new Date(iso).toLocaleDateString(loc(l), { month: "short" }),
});

/** Convert ISO to the value used by <input type="datetime-local"> in local time. */
export const toLocalInput = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const kindKey = (k: string) =>
  (k === "concert" ? "concert" : k === "repetitie" ? "rehearsal" : "other") as "concert" | "rehearsal" | "other";
