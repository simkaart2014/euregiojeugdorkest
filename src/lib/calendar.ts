export type CalEvent = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  location_name: string;
  location_address: string;
  description: string | null;
};

const endOf = (e: CalEvent) => e.ends_at ?? new Date(new Date(e.starts_at).getTime() + 2 * 3600_000).toISOString();
const location = (e: CalEvent) => [e.location_name, e.location_address].filter(Boolean).join(", ");
/** UTC basic format: 20261104T183000Z */
export const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function googleCalendarUrl(e: CalEvent) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${icsDate(e.starts_at)}/${icsDate(endOf(e))}`,
    location: location(e),
    details: e.description ?? "",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function outlookCalendarUrl(e: CalEvent) {
  const p = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: e.title,
    startdt: new Date(e.starts_at).toISOString(),
    enddt: new Date(endOf(e)).toISOString(),
    location: location(e),
    body: e.description ?? "",
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p}`;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function buildIcs(events: CalEvent[], calName = "Euregio Jeugd Orkest") {
  const stamp = icsDate(new Date().toISOString());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Euregio Jeugd Orkest//Agenda//NL",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(calName)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@euregiojeugdorkest.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(e.starts_at)}`,
      `DTEND:${icsDate(endOf(e))}`,
      `SUMMARY:${esc(e.title)}`,
      `LOCATION:${esc(location(e))}`,
      ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

export function downloadIcs(e: CalEvent) {
  const blob = new Blob([buildIcs([e])], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${e.title.replace(/[^\w-]+/g, "_")}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}
