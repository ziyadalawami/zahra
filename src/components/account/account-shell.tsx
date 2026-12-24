import type { ReactNode } from "react";
import { AccountNav, type AccountPage } from "@/components/account/account-nav";
import { PageOpening } from "@/components/layout/page-opening";

type AccountShellProps = {
  current: AccountPage;
  /** Id of the `<h1>`. */
  id: string;
  /** An `<em>` in it is the accent word. */
  title: ReactNode;
  /** One line under the heading. */
  body?: string;
  /** `data-slot` of that line (the wishlist count). */
  bodySlot?: string;
  /** The frame of the content; an empty page brings its own (`null`). */
  frame?: string | null;
  children: ReactNode;
};

/**
 * The frame of My account, My orders, My wishlist and My reviews (specs/028-account-auth-errors
 * FR-009, FR-013): the dark `PageOpening` with the page's heading, its line and the links between
 * the four pages, then the page's content on the same edges as the header.
 */
export function AccountShell({ current, id, title, body, bodySlot, frame = "page-wrap pt-10 pb-24", children }: AccountShellProps) {
  return (
    <>
      <PageOpening id={id} title={title} lead={body} leadSlot={bodySlot}>
        <div data-slot="opening-tabs" className="mt-[26px]">
          <AccountNav current={current} />
        </div>
      </PageOpening>
      {frame === null ? children : <div className={frame}>{children}</div>}
    </>
  );
}
