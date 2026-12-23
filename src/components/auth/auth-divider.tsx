import { useTranslations } from "next-intl";

/**
 * The "or" between the Google button and the email form (specs/021-google-login contracts/ui.md,
 * boards `.or`). The lines are decoration; the word is read as plain text.
 */
export function AuthDivider() {
  const t = useTranslations("auth.google");
  return (
    <div className="my-[22px] flex items-center gap-[14px] text-sm text-muted-foreground" data-slot="auth-divider">
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
      <span>{t("or")}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}
