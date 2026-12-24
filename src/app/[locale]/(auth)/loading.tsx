"use client";

import { useTranslations } from "next-intl";
import { AuthFrame } from "@/components/auth/auth-frame";
import { Spinner } from "@/components/auth/spinner";

/** Shown while an auth page renders on the server (constitution III): the page's own frame, waiting. */
export default function AuthLoading() {
  const t = useTranslations("auth");
  return (
    <AuthFrame entrance={false}>
      <div role="status" className="flex min-h-64 items-center justify-center gap-3 text-muted-foreground">
        <Spinner className="size-5 text-primary" />
        <span>{t("loading")}</span>
      </div>
    </AuthFrame>
  );
}
