"use client";

import { LoaderCircleIcon, SearchIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useTransition, type FormEvent, type RefObject } from "react";
import { getPathname, usePathname, useRouter } from "@/i18n/navigation";
import { SEARCH_MAX_LENGTH } from "@/lib/catalog/shop-query";
import { cn } from "@/lib/utils";

type SearchBoxProps = {
  /** Id of the input. */
  inputId: string;
  /** Called with what is in the field, as it is typed. */
  onTextChange: (text: string) => void;
  /** Called with a search as it is sent. */
  onSubmitted: (text: string) => void;
  /** Called once a search has finished loading its results (the panel closes then). */
  onSearched: () => void;
  className?: string;
};

/**
 * Shows the shop's current search in the field (only on /shop paths). It reads the address, so
 * it sits in its own Suspense boundary: the form around it is rendered on the server and never
 * replaced, so nothing typed before hydration is lost.
 */
function QuerySync({ inputRef }: { inputRef: RefObject<HTMLInputElement | null> }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onShop = pathname === "/shop" || pathname.startsWith("/shop/");
  const current = onShop ? (searchParams.get("q") ?? "").trim().slice(0, SEARCH_MAX_LENGTH) : "";

  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) {
      input.value = current;
    }
  }, [current, inputRef]);

  return null;
}

/**
 * The search panel's field (specs/026-shop-and-product, board ShopSearch;
 * specs/005-shop-discovery US2, FR-010, research R8, contracts/ui-discovery.md `SearchBox`). A plain GET form to the localized shop with one field named `q`, so it works
 * before JavaScript loads. After hydration it submits with a client-side navigation and shows a
 * pending spinner while the shop renders (R18). A new search always covers all categories and
 * starts without filters (FR-011).
 */
export function SearchBox({ inputId, onTextChange, onSubmitted, onSearched, className }: SearchBoxProps) {
  const t = useTranslations("search");
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const searching = useRef(false);

  // The search's results are on screen: the spinner stops, and the caller hears about it.
  useEffect(() => {
    if (isPending) searching.current = true;
    else if (searching.current) {
      searching.current = false;
      onSearched();
    }
  }, [isPending, onSearched]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    if (value) onSubmitted(value);
    startTransition(() => {
      router.push(value ? { pathname: "/shop", query: { q: value } } : "/shop");
    });
  }

  return (
    <form
      role="search"
      action={getPathname({ locale, href: "/shop" })}
      method="get"
      onSubmit={handleSubmit}
      data-slot="search-box"
      className={cn("relative flex w-full items-center", className)}
    >
      <Suspense fallback={null}>
        <QuerySync inputRef={inputRef} />
      </Suspense>
      <input
        ref={inputRef}
        id={inputId}
        name="q"
        type="search"
        maxLength={SEARCH_MAX_LENGTH}
        enterKeyHint="search"
        autoComplete="off"
        aria-label={t("label")}
        placeholder={t("placeholder")}
        onChange={(event) => onTextChange(event.target.value)}
        // On the phone's pomegranate bar the focus ring is gold, like every dark ground.
        className="h-[52px] w-full min-w-0 rounded-md border border-transparent bg-card ps-11 pe-[14px] text-base text-ink placeholder:text-muted-foreground focus-visible:outline-gold lg:border-pomegranate/[.22] lg:focus-visible:outline-ring [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        aria-label={t("submit")}
        aria-busy={isPending || undefined}
        className="absolute start-0 inline-flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-primary"
      >
        {isPending ? (
          <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-5 animate-spin" />
        ) : (
          <SearchIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
        )}
      </button>
    </form>
  );
}
