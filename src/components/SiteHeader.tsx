import { Link } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { useMember } from "@/hooks/use-member";
import { Button } from "@/components/ui/button";
import { useLogo } from "@/hooks/use-logo";
import { NotificationBell } from "@/components/NotificationBell";

export function SiteHeader() {
  const { t, tt } = useT();
  const { data } = useMember();
  const logo = useLogo();
  const navCls = "whitespace-nowrap text-sm font-medium text-muted-foreground hover:text-primary transition-colors";
  const active = { className: "whitespace-nowrap text-sm font-semibold text-primary" };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="" className="h-10 w-10 object-contain" />
            <span className="font-display text-base uppercase leading-none tracking-wide">
              Euregio <span className="text-primary">Jeugd</span> <span className="text-brand-orange">Orkest</span>
            </span>
          </Link>
          {data?.user && <NotificationBell />}
        </div>
        <nav className="order-3 flex w-full gap-5 overflow-x-auto sm:order-none sm:w-auto">
          {data?.user && (
            <>
              <Link to="/agenda" className={navCls} activeProps={active}>{t("agenda")}</Link>
              <Link to="/berichten" className={navCls} activeProps={active}>{t("messages")}</Link>
              <Link to="/profiel" className={navCls} activeProps={active}>{t("profile")}</Link>
              {(data.isStaff || data.isTreasurer) && (
                <Link to="/leden" className={navCls} activeProps={active}>{tt("Leden", "Members")}</Link>
              )}
              {data.isAdmin && (
                <>
                  <Link to="/afmeldingen" className={navCls} activeProps={active}>{t("absences")}</Link>
                  <Link to="/beheer" className={navCls} activeProps={active}>{t("admin")}</Link>
                </>
              )}
            </>
          )}
        </nav>
        {!data?.user && (
          <div className="ml-auto">
            <Button size="sm" asChild>
              <Link to="/auth">{t("login")}</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
