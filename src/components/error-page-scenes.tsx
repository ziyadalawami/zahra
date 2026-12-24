"use client";

import { CircleAlertIcon, WifiOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";
import { ErrorRing, ErrorScene } from "@/components/error-scene";
import { ButtonLink } from "@/components/layout/button-link";
import { Button } from "@/components/ui/button";
import { isConnectionError } from "@/lib/connection/connection-rules";

export type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

/**
 * What an error boundary shows, translated (constitution III), on the shop's pages and, filling the
 * window and standing still, on the admin pages (specs/029-admin-pages research R2). It never shows
 * the error's message or stack; the digest links it to the server log.
 *
 * When the store couldn't be reached (specs/023-offline-forms FR-004, FR-005, research R3), the
 * last action may still have gone through, so the page says it can't be confirmed and points to
 * My orders instead of the general message. Server errors keep the general page (FR-012).
 */
export function ErrorPageScenes({ error, retry, admin = false }: ErrorPageProps & { admin?: boolean }) {
  const t = useTranslations("errorPage");
  const connection = typeof navigator !== "undefined" && isConnectionError(error, navigator.onLine);

  useEffect(() => {
    const digest =
      error instanceof Error && "digest" in error ? String((error as { digest: unknown }).digest) : undefined;
    console.error(
      JSON.stringify({ scope: "ui", event: "page error", digest, kind: connection ? "connection" : undefined }),
    );
  }, [error, connection]);

  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  if (connection) {
    return (
      <ErrorScene
        role="alert"
        fullWindow={admin}
        still={admin}
        mark={
          <ErrorRing>
            <WifiOffIcon strokeWidth={1.25} />
          </ErrorRing>
        }
        title={t.rich("connectionTitle", { em })}
        body={t("connectionBody")}
      >
        <ButtonLink href="/orders" variant="paper">
          {t("myOrders")}
        </ButtonLink>
        <Button type="button" variant="outline" onClick={() => retry()}>
          {t("retry")}
        </Button>
      </ErrorScene>
    );
  }

  return (
    <ErrorScene
      role="alert"
      fullWindow={admin}
      still={admin}
      mark={
        <ErrorRing>
          <CircleAlertIcon strokeWidth={1.25} />
        </ErrorRing>
      }
      title={t.rich("heading", { em })}
      body={t("body")}
    >
      <Button type="button" variant="paper" onClick={() => retry()}>
        {t("retry")}
      </Button>
      <ButtonLink href="/" variant="outline" arrow={false}>
        {t("backHome")}
      </ButtonLink>
    </ErrorScene>
  );
}
