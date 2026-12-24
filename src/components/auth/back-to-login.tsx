import { ArrowLeftIcon } from "lucide-react";
import { TextLink } from "@/components/layout/text-link";

/** The way back to the login page, at the foot of the other login cards. */
export function BackToLogin({ label }: { label: string }) {
  return (
    <TextLink kind="single" href="/login" className="mt-5 gap-2 text-[15px]">
      <ArrowLeftIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] rtl:-scale-x-100" />
      {label}
    </TextLink>
  );
}
