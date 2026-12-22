import { getFormatter, getTranslations } from "next-intl/server";
import { formatCount } from "@/lib/locale-format";

/** The policy's numbered sections, in order. Each is a message key and the section's `id`. */
export const PRIVACY_SECTIONS = ["collect", "use", "share", "google", "cookies", "keep"] as const;

/**
 * "On this page" on the Privacy page (specs/025-home-and-story FR-041, research R13, board
 * `StoryPrivacy`): plain links to the six sections, from `lg` only, staying in view below the header
 * while the text scrolls. The site's scroll margin keeps each heading clear of the header.
 */
export async function PrivacyContents() {
  const t = await getTranslations("privacy");
  const format = await getFormatter();
  return (
    <nav
      data-slot="privacy-contents"
      aria-labelledby="privacy-contents-label"
      className="sticky top-[calc(var(--header-h)+var(--offline-notice-height,0px)+24px)] hidden lg:block"
    >
      <p id="privacy-contents-label" className="label-text mb-[10px] text-muted-foreground">
        {t("contentsLabel")}
      </p>
      <ol>
        {PRIVACY_SECTIONS.map((id, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="flex min-h-11 items-center border-b border-border text-[15px] text-inherit no-underline transition-colors duration-150 hover:text-primary"
            >
              <span aria-hidden="true" className="w-[26px] shrink-0 font-display text-sm font-light text-primary [&:lang(en)]:tracking-[-0.025em]">
                {formatCount(format, index + 1).padStart(2, "0")}
              </span>
              {t(`sections.${id}.title`)}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
