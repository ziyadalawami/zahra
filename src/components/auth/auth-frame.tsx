"use client";

import { CheckIcon } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { ArchMark } from "@/components/brand/arch-mark";

type AuthFrameProps = {
  /** The page's `<h1>`; an `<em>` in it is the accent word. Without it (loading) its space is kept. */
  heading?: ReactNode;
  /** One line under the heading. */
  lead?: ReactNode;
  /**
   * Set when the page is the answer to a form: the whole frame is announced, and focus moves to the
   * heading, or stays with the answer's own error.
   */
  result?: "heading" | "error";
  /** Off while the page is loading, so the card doesn't enter twice. */
  entrance?: boolean;
  /** What is in the card. */
  children: ReactNode;
};

const HEADING = "mt-[25px] text-[44px] leading-[1.1] break-words [&:lang(ar)]:leading-[1.3]";
const LEAD = "mx-auto mt-3 max-w-[420px] text-paper/78";
/** Keeps a line's height while there is nothing to say yet. */
const BLANK = "\u00a0";

/**
 * The frame of the login pages (specs/028-account-auth-errors research R12, boards `.ac-op` and
 * `.ac-card`): the arch mark, the heading and a line on pomegranate, and a card that overlaps them.
 * Each form renders it itself, because the heading follows the form's answer; the frame then stays
 * in place and only its words and content change.
 */
export function AuthFrame({ heading, lead, result, entrance = true, children }: AuthFrameProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (result === "heading") headingRef.current?.focus();
  }, [result]);

  return (
    <div role={result ? "status" : undefined}>
      <div
        data-slot="auth-opening"
        data-ground="dark"
        className="bg-pomegranate px-4 pt-10 pb-[104px] text-center text-paper lg:px-16 lg:pt-[72px] lg:pb-[140px]"
      >
        <ArchMark height={46} className="mx-auto text-gold" />
        {heading ? (
          <h1 ref={headingRef} tabIndex={-1} className={HEADING}>
            {heading}
          </h1>
        ) : (
          <div aria-hidden="true" className={HEADING}>
            {BLANK}
          </div>
        )}
        {lead ? <p className={LEAD}>{lead}</p> : null}
      </div>
      <div
        data-slot="auth-card"
        className={`${entrance ? "hero-enter " : ""}relative mx-auto -mt-[72px] w-[calc(100%-32px)] max-w-[480px] rounded-md border border-pomegranate/12 bg-card px-5 py-7 shadow-[0_24px_48px_-32px_rgb(58_30_36/0.45)] lg:-mt-24 lg:p-10`}
      >
        <div>{children}</div>
      </div>
    </div>
  );
}

/**
 * The round tick over a result that went well (board `AuthVerified`). Decoration. It fades in
 * (globals.css, "Result tick"); `withCard` is for a page that opens on it, a beat after the card.
 */
export function ResultTick({ withCard = false }: { withCard?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-with-card={withCard ? "" : undefined}
      className="result-tick mx-auto mb-[18px] grid size-14 place-items-center rounded-full bg-sage text-success"
    >
      <CheckIcon strokeWidth={1.25} className="size-[26px]" />
    </span>
  );
}

/** The line and the link at the foot of the login and sign-up cards ("New here? Create an account"). */
export function CardFoot({ children }: { children: ReactNode }) {
  return <p className="mt-7 border-t border-border pt-5 text-[15px]">{children}</p>;
}
