"use client";

import { useTranslations } from "next-intl";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { FormField } from "./form-field";

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  autoComplete: "new-password" | "current-password";
  error?: string;
  hint?: string;
  minLength?: number;
  maxLength?: number;
};

/**
 * Password input with a show/hide toggle (FR-005, contracts/ui-auth.md): a thin eye inside the
 * field, named "Show password" / "Hide password" for screen readers. It never takes a
 * default value, so a rejected form always clears the password (FR-028).
 */
export function PasswordField({ id, label, error, hint, ...inputProps }: PasswordFieldProps) {
  const t = useTranslations("auth.fields");
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={hint}
      required
      dir="ltr"
      {...inputProps}
      renderInput={(props) => (
        // The eye sits inside the field at the page's end (brand round 2026-11-28). The field
        // itself is always left to right, so its room for the eye flips on Arabic pages.
        <div className="relative">
          <Input {...props} type={visible ? "text" : "password"} className="pe-[52px] rtl:ps-[52px] rtl:pe-[14px]" />
          <IconButton
            type="button"
            aria-label={visible ? t("hidePassword") : t("showPassword")}
            aria-pressed={visible}
            aria-controls={id}
            onClick={() => setVisible((value) => !value)}
            className="absolute end-1 top-1"
          >
            {visible ? (
              <EyeOffIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
            ) : (
              <EyeIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
            )}
          </IconButton>
        </div>
      )}
    />
  );
}
