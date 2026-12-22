import { Clock3Icon, MailIcon, MapPinIcon, PhoneIcon, type LucideIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { formatSlotTime } from "@/lib/locale-format";
import { STORE_CONTACT } from "@/lib/store-contact";

const NO_BREAK_SPACE = String.fromCharCode(0xa0);

/** Joins a time's parts ("7:00 PM") with no-break spaces, so it never wraps inside. */
function keepTogether(time: string): string {
  return time.replace(/\s/g, NO_BREAK_SPACE);
}

type WayProps = {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** The button that uses this way, when there is one. */
  children?: ReactNode;
};

function Way({ icon: Icon, label, value, children }: WayProps) {
  return (
    <li className="flex items-start gap-4 border-b border-border py-6 lg:flex-col lg:border-t lg:border-b-0">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-primary"
      >
        <Icon strokeWidth={1.25} className="size-[22px]" />
      </span>
      <div className="min-w-0">
        <p className="label-text text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-xl leading-[1.55] font-light text-balance wrap-anywhere [&:lang(en)]:tracking-[-0.025em]">{value}</p>
        {children ? <div className="mt-[14px]">{children}</div> : null}
      </div>
    </li>
  );
}

/**
 * The four ways to reach the studio (specs/025-home-and-story FR-031, board `StoryContact`): email
 * and phone with their buttons, then where it is and when it is open. The email and the number read
 * left to right in Arabic too. The details are fictional (demo store), from `STORE_CONTACT`.
 */
export async function ContactWays() {
  const t = await getTranslations("contact");
  const format = await getFormatter();
  const { email, phone, hours } = STORE_CONTACT;

  return (
    <section data-slot="contact-ways" aria-label={t("waysLabel")} className="page-wrap pt-14 pb-20">
      <ul className="lg:grid lg:grid-cols-4 lg:gap-6">
        <Way icon={MailIcon} label={t("emailLabel")} value={<bdi dir="ltr">{email}</bdi>}>
          <Button asChild size="sm">
            <a href={`mailto:${email}`}>{t("emailButton")}</a>
          </Button>
        </Way>
        <Way icon={PhoneIcon} label={t("phoneLabel")} value={<bdi dir="ltr">{phone}</bdi>}>
          <Button asChild size="sm" variant="outline">
            <a href={`tel:${phone.replaceAll(" ", "")}`}>{t("phoneButton")}</a>
          </Button>
        </Way>
        <Way icon={MapPinIcon} label={t("districtLabel")} value={t("districtValue")} />
        <Way
          icon={Clock3Icon}
          label={t("hoursLabel")}
          value={t("hoursValue", {
            open: keepTogether(formatSlotTime(format, hours.openMinute)),
            close: keepTogether(formatSlotTime(format, hours.closeMinute)),
          })}
        />
      </ul>
    </section>
  );
}
