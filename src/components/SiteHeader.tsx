import { Link, useNavigate } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { useMember } from "@/hooks/use-member";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const { t, lang, setLang } = useT();
  const { data } = useMember();
  const navigate = useNavigate();
  const navCls = "text-sm font-medium text-muted-foreground hover:text-primary transition-colors";
  const active = { className: "text-sm font-semibold text-primary" };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-display text-lg font-bold text-primary-foreground">
            E
          </span>
          <span className="font-display text-lg font-semibold leading-tight">
            Euregio <span className="text-primary">Jeugd Orkest</span>
          </span>
        </Link>
        <nav className="order-3 flex w-full gap-5 overflow-x-auto sm:order-none sm:w-auto">
          {data?.user && (
            <>
              <Link to="/agenda" className={navCls} activeProps={active}>{t("agenda")}</Link>
              <Link to="/berichten" className={navCls} activeProps={active}>{t("messages")}</Link>
              <Link to="/profiel" className={navCls} activeProps={active}>{t("profile")}</Link>
              {data.isAdmin && (
                <Link to="/beheer" className={navCls} activeProps={active}>{t("admin")}</Link>
              )}
            </>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-full border p-0.5 text-xs font-semibold">
            {(["nl", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`rounded-full px-2.5 py-1 uppercase ${lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                {l}
              </button>
            ))}
          </div>
          {data?.user ? (
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/" });
              }}
            >
              {t("logout")}
            </Button>
          ) : (
            <Button size="sm" asChild>
              <Link to="/auth">{t("login")}</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
