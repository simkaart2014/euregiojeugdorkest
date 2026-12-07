<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Rules
- Signup approval lives in a dedicated tested component, only updates pending requests, and relies on database triggers for access and decision notifications; this prevents duplicate decisions and client-forged notifications.
- Contributions use a shared school-year helper and store the starting year in the existing year field; this preserves payment records across profile, management and export views.
- Membership = email in `allowed_emails` (checked by `is_member` SQL fn); admin via `user_roles`, auto-granted to the manager email by signup trigger. Why: manager controls access by email only.
- UI strings live in `src/lib/i18n.tsx` (nl/en). Why: bilingual site from one dictionary.
- Logo override is a data URL in `site_settings` (key `logo`); public storage buckets are blocked in this workspace. Why: admin can replace the logo without a bucket.
- Calendar sync = per-member secret token (`calendar_tokens`) feeding `/api/public/calendar/<token>.ics`, re-checking `is_member` on each fetch. Why: subscription apps can't sign in.
- Absence request and review controls share validation helpers; database RLS requires current membership for owner reads, preserves admin history access, and triggers enforce writes with decisions updated only from pending. Why: revoked members lose read access while decision history stays intact.
- AI text drafting runs only in server functions (`src/lib/*.functions.ts`) via `@lovable.dev/ai-gateway` behind `requireSupabaseAuth`; the member reviews the draft before submitting. Why: keep prompts/keys server-side and the member in control.
- Carpool email links use the shared validated link helper and a user-entered recipient; no recipient is stored or guessed, preventing accidental addressing and mail-header injection.
- Carpool message templates are filled locally from the translation dictionary and remain editable; this avoids server requests and paid generation when preparing a share.
- Logistics overviews expose only name, phone, city and email for participants in the selected activity to current members; members coordinate directly without manager assignments.
