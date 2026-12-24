import type { ReactNode } from "react";

/**
 * Shared by every auth page: the space under the card. The opening and the card are `AuthFrame`,
 * which each form renders, because the heading follows the form's answer (specs/028-account-auth-
 * errors research R12). Adds no providers and changes no behaviour.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="pb-24">{children}</div>;
}
