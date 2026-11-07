import { createFileRoute } from "@tanstack/react-router";
import { MemberGate } from "@/components/MemberGate";
import { AbsenceManager } from "@/components/AbsenceManager";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/afmeldingen")({
  head: () => ({ meta: [
    { title: "Afmeldingen — Euregio Jeugd Orkest" },
    { name: "description", content: "Beoordeling en geschiedenis van afmeldingsverzoeken van orkestleden." },
    { property: "og:title", content: "Afmeldingen — Euregio Jeugd Orkest" },
    { property: "og:description", content: "Afmeldingsverzoeken beoordelen en terugzien." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AbsencesPage,
});
function AbsencesPage() {
  const { t } = useT();
  return <MemberGate adminOnly><div className="mx-auto max-w-4xl space-y-6 px-4 py-10"><h1 className="text-3xl font-semibold">{t("absences")}</h1><AbsenceManager /></div></MemberGate>;
}