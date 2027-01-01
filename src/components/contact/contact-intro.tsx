import Image from "next/image";
import { getTranslations } from "next-intl/server";
import contactPhoto from "@/assets/images/contact/intro.jpg";
import { ArchWindow } from "@/components/arch-window";
import { PageOpening } from "@/components/layout/page-opening";
import { softPlaceholder } from "@/lib/soft-placeholder";

/**
 * The Contact page's opening (specs/025-home-and-story FR-030, board `StoryContact`): the dark page
 * opening with a still life in the arched window, beside the words on desktop and under them on
 * phones. The words and the photo keep their entrance.
 */
export async function ContactIntro() {
  const t = await getTranslations("contact");
  return (
    <PageOpening
      id="contact-title"
      slot="contact-intro"
      slow
      title={<span className="block max-w-[14ch]">{t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}</span>}
      lead={<span className="block max-w-[480px] pt-[2px]">{t("body")}</span>}
      media={
        <ArchWindow className="w-[72%] max-w-[300px] self-center lg:w-full lg:max-w-none">
          <Image
            src={contactPhoto}
            alt={t("photoAlt")}
            fill
            preload
            sizes="(min-width: 1024px) 560px, 324px"
            placeholder={softPlaceholder(contactPhoto)}
            className="hero-photo-enter object-cover"
          />
        </ArchWindow>
      }
    />
  );
}
