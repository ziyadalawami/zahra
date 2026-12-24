"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const SECTIONS = ["details", "addresses", "password", "log-out"] as const;
type SectionId = (typeof SECTIONS)[number];

/** A section is being read once its top has passed this part of the window. */
const READING_LINE = 0.4;

function sectionBeingRead(): SectionId {
  const line = window.innerHeight * READING_LINE;
  const passed = SECTIONS.filter((id) => {
    const section = document.getElementById(id);
    return section !== null && section.getBoundingClientRect().top <= line;
  });
  return passed.at(-1) ?? SECTIONS[0];
}

/**
 * The My account page's contents, beside its panels from `lg` only (specs/028-account-auth-errors
 * FR-014, research R5, boards `.sec-nav`). It stays in view and marks the section being read. The
 * links are plain `#id` links; without JavaScript the mark stays on the first one.
 */
export function AccountSectionNav() {
  const t = useTranslations("account");
  const tMenu = useTranslations("accountMenu");
  const [current, setCurrent] = useState<SectionId>(SECTIONS[0]);

  useEffect(() => {
    const update = () => setCurrent(sectionBeingRead());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <nav
      aria-label={t("sectionsLabel")}
      className="sticky top-[calc(var(--header-h)+var(--offline-notice-height,0px)+24px)]"
    >
      <ul>
        {SECTIONS.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === current ? "true" : undefined}
              className="flex min-h-11 items-center border-s-2 border-pomegranate/14 ps-4 text-[15px] text-foreground no-underline transition-colors duration-150 hover:text-primary aria-[current=true]:border-primary aria-[current=true]:font-medium aria-[current=true]:text-primary"
            >
              {id === "log-out" ? tMenu("logOut") : t(`${id}.heading`)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
