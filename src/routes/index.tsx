import { createFileRoute, Link } from "@tanstack/react-router";
import heroAsset from "@/assets/orchestra_stage.jpeg.asset.json";
const hero = heroAsset.url;
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Euregio Jeugd Orkest — Agenda & leden" },
      { name: "description", content: "Het Euregio Jeugd Orkest: agenda, berichten en ledeninformatie op één plek." },
      { property: "og:title", content: "Euregio Jeugd Orkest" },
      { property: "og:description", content: "Agenda, berichten en ledeninformatie van het Euregio Jeugd Orkest." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: hero },
      { name: "twitter:image", content: hero },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useT();
  return (
    <>
      <section className="relative overflow-hidden bg-hero text-primary-foreground">
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] opacity-80">Sinds 1985 · NL · BE</p>
            <h1 className="text-4xl font-semibold leading-[1.05] md:text-6xl">Euregio Jeugd Orkest</h1>
            <p className="mt-4 max-w-md text-lg opacity-90">{t("tagline")}</p>
            <p className="mt-2 max-w-md text-sm opacity-75">{t("heroSub")}</p>
            <Button size="lg" variant="secondary" className="mt-8" asChild>
              <Link to="/agenda">{t("heroCta")}</Link>
            </Button>
          </div>
          <img
            src={hero}
            alt="Jonge musici van het orkest op het podium"
            width={678}
            height={452}
            className="aspect-[3/2] w-full rounded-2xl object-cover shadow-2xl ring-4 ring-primary-foreground/20"
          />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-10 max-w-3xl">
          <div>
            <h2 className="text-3xl font-semibold">{t("aboutTitle")}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t("aboutText")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
