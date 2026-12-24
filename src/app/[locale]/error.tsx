"use client";

import { ErrorPageScenes, type ErrorPageProps } from "@/components/error-page-scenes";

/** The error boundary for every page under a locale; the admin pages have their own. */
export default function LocaleError(props: ErrorPageProps) {
  return <ErrorPageScenes {...props} />;
}
