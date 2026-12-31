"use client";

import { useLocale } from "next-intl";
import { useActionState, useEffect } from "react";
import { INITIAL_ACTION_STATE, type ActionState } from "@/lib/auth/action-state";

type AuthAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * `useActionState` for auth forms. The Server Action is passed straight through, never bound:
 * a `.bind()`-bound action posted before hydration leaves React's server renderer waiting forever
 * (specs/020-roles-security-hardening FR-036). Each form sends `locale` as a hidden field instead,
 * and the server validates it. A form with fields is `inert` while pending: React resets it when the
 * answer comes, which would wipe anything typed since. That also takes the focus out of the form, so a
 * refused field gets it back here (a form-wide error takes it itself, `FormAlert`).
 */
export function useAuthAction(action: AuthAction) {
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, INITIAL_ACTION_STATE);
  useEffect(() => {
    if (state.status !== "error" || state.formError || !state.fieldErrors) return;
    document.querySelector<HTMLElement>('form [aria-invalid="true"]')?.focus();
  }, [state]);

  return [state, formAction, pending, locale] as const;
}
