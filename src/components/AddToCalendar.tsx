import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { downloadIcs, googleCalendarUrl, outlookCalendarUrl, type CalEvent } from "@/lib/calendar";
import { useT } from "@/lib/i18n";

export function AddToCalendar({ event }: { event: CalEvent }) {
  const { t } = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm"><CalendarPlus className="h-4 w-4" />{t("addToCalendar")}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem asChild><a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer">Google Agenda</a></DropdownMenuItem>
        <DropdownMenuItem onSelect={() => downloadIcs(event)}>Apple Agenda</DropdownMenuItem>
        <DropdownMenuItem asChild><a href={outlookCalendarUrl(event)} target="_blank" rel="noopener noreferrer">Outlook.com</a></DropdownMenuItem>
        <DropdownMenuItem onSelect={() => downloadIcs(event)}>Outlook (desktop) · .ics</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
