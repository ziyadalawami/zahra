"use client";

import { ErrorPageScenes, type ErrorPageProps } from "@/components/error-page-scenes";

/**
 * The admin pages' error boundary (specs/029-admin-pages research R2, FR-012): the shop's error page
 * alone in the window, without the admin frame, whose own reads may be what failed.
 */
export default function AdminError(props: ErrorPageProps) {
  return (
    <main id="main-content">
      <ErrorPageScenes {...props} admin />
    </main>
  );
}
