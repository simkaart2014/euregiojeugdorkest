import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { useMember } from "@/hooks/use-member";
import { useT } from "@/lib/i18n";
import { MANAGER_EMAIL } from "@/lib/links";

export function MemberGate({ children, adminOnly }: { children: ReactNode; adminOnly?: boolean }) {
  const { data, isLoading } = useMember();
  const { t } = useT();
  if (isLoading || !data) return <div className="py-20 text-center text-muted-foreground">…</div>;
  const ok = adminOnly ? data.isAdmin : data.isMember;
  if (!ok) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-accent text-primary">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold">{t("pendingTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("pendingText")}</p>
        <a href={`mailto:${MANAGER_EMAIL}`} className="mt-4 inline-block text-sm font-semibold text-primary underline">
          {MANAGER_EMAIL}
        </a>
      </div>
    );
  }
  return <>{children}</>;
}
