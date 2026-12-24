"use client";

import { LoaderCircleIcon, LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLogOut } from "@/components/layout/use-log-out";
import { cn } from "@/lib/utils";
import { useHydrated } from "./use-hydrated";

/**
 * "Log out" at the foot of the admin menu and of the page on a phone (specs/029-admin-pages FR-015).
 * Logging out needs JavaScript, as in the shop, so until the page is ready it only keeps its space.
 */
export function AdminLogOut({ className }: { className?: string }) {
  const t = useTranslations("accountMenu");
  const tErrors = useTranslations("auth.errors");
  const ready = useHydrated();
  const { status, logOut } = useLogOut();
  const pending = status === "pending";
  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => void logOut()}
        className={cn(className, !ready && "invisible")}
      >
        {pending ? (
          <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-4 animate-spin" />
        ) : (
          <LogOutIcon aria-hidden="true" strokeWidth={1.25} className="size-4 -scale-x-100 rtl:scale-x-100" />
        )}
        {pending ? t("loggingOut") : t("logOut")}
      </button>
      {status === "error" ? (
        <p role="alert" className="text-sm font-medium text-destructive in-data-[ground=dark]:text-gold">
          {tErrors("unexpected")}
        </p>
      ) : null}
    </>
  );
}
