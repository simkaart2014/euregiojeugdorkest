import { MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mapsUrl } from "@/lib/links";
import { useT } from "@/lib/i18n";

export function LocationBlock({ name, address }: { name: string; address: string }) {
  const { t } = useT();
  if (!name && !address) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5">
      <div className="flex items-start gap-2 text-sm">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          {name && <div className="font-semibold">{name}</div>}
          {address && <div className="text-muted-foreground">{address}</div>}
        </div>
      </div>
      <Button variant="outline" size="sm" asChild>
        <a href={mapsUrl(name, address)} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="h-4 w-4" />
          {t("viewMap")}
        </a>
      </Button>
    </div>
  );
}
