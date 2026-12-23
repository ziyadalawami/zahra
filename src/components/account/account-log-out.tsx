"use client";

import { LoaderCircleIcon, LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useHydrated } from "@/components/admin/use-hydrated";
import { useLogOut } from "@/components/layout/use-log-out";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AccountFormError } from "./account-form-parts";

/**
 * "Log out" at the foot of My account (specs/028-account-auth-errors research R5). Logging out needs
 * JavaScript, as in the header, so until the page is ready the button only keeps its space.
 */
export function AccountLogOut() {
  const t = useTranslations("accountMenu");
  const tErrors = useTranslations("auth.errors");
  const ready = useHydrated();
  const { status, logOut } = useLogOut();
  const pending = status === "pending";

  return (
    <section id="log-out" aria-label={t("logOut")} className="flex flex-col items-start gap-3 py-2">
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        aria-busy={pending}
        onClick={() => void logOut()}
        className={cn(!ready && "invisible")}
      >
        {pending ? (
          <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] animate-spin" />
        ) : (
          <LogOutIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] rtl:-scale-x-100" />
        )}
        {pending ? t("loggingOut") : t("logOut")}
      </Button>
      {status === "error" ? <AccountFormError focusKey={status}>{tErrors("unexpected")}</AccountFormError> : null}
    </section>
  );
}
