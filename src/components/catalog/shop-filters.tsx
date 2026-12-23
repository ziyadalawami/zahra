"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ChipCheckbox } from "@/components/ui/chip";
import { COLOR_KEYS, type ColorKey } from "@/lib/catalog/colors";
import type { OccasionSlug } from "@/lib/catalog/occasions";
import { PRICE_INPUT_MAX_LENGTH } from "@/lib/catalog/price-input";
import { parseShopQuery, toQueryString, type OccasionCounts, type ShopQuery } from "@/lib/catalog/shop-query";
import { DEFAULT_SORT } from "@/lib/catalog/shop-sort";
import { formatCount } from "@/lib/locale-format";
import { cn } from "@/lib/utils";

export type FilterOccasion = { slug: OccasionSlug; name: string };

type ShopFiltersProps = {
  query: ShopQuery;
  occasions: readonly FilterOccasion[];
  /** How many products each occasion would bring, with the choices of this form. */
  occasionCounts: OccasionCounts;
  currency: string;
  /** `/shop` or `/shop/{category}`: the form's action. */
  basePath: string;
  /** Prefix for element ids, unique per rendered form. */
  idPrefix: string;
  /** The sheet hears each change here; the page behind doesn't change. */
  onDraftChange?: (draft: ShopQuery) => void;
  /** The sheet applies the choices. Without it the form posts itself, with its own button. */
  onApply?: (draft: ShopQuery) => void;
  /** Id of the form, so a button outside it (the sheet footer) can submit it. */
  formId?: string;
  className?: string;
};

type FormState = { occasions: OccasionSlug[]; colors: ColorKey[]; min: string; max: string };

function stateFrom(query: ShopQuery): FormState {
  return {
    occasions: query.occasions,
    colors: query.colors,
    min: query.problems.min ? query.invalidInput.min : query.minMajor === null ? "" : String(query.minMajor),
    max: query.problems.max ? query.invalidInput.max : query.maxMajor === null ? "" : String(query.maxMajor),
  };
}

/**
 * The query the form describes, parsed exactly like the address (one source of truth). The
 * search and the sort come from the page, not the form (specs/010-product-extras research R11).
 */
function queryFrom(state: FormState, page: ShopQuery): ShopQuery {
  const params = new URLSearchParams();
  if (page.qDisplay) params.set("q", page.qDisplay);
  for (const occasion of state.occasions) params.append("occasion", occasion);
  for (const color of state.colors) params.append("color", color);
  if (state.min.trim()) params.set("min", state.min);
  if (state.max.trim()) params.set("max", state.max);
  if (page.sort !== DEFAULT_SORT) params.set("sort", page.sort);
  return parseShopQuery(params);
}

function toggle<T>(list: readonly T[], value: T, on: boolean): T[] {
  return on ? [...list.filter((item) => item !== value), value] : list.filter((item) => item !== value);
}

const LEGEND_CLASSES =
  "mb-[14px] font-display text-xl leading-[1.3] font-normal [&:lang(en)]:tracking-[-0.025em]";
const RULE = <hr className="border-t border-border" />;

/**
 * The shop's occasion, color and price filters (specs/005-shop-discovery FR-016 to FR-028,
 * research R5–R7, contracts/ui-discovery.md `ShopFilters`). A real GET form with native
 * controls, so it works before JavaScript (026, board `ShopFilters`: occasions as checkboxes with
 * their numbers, colours as chips): the "Apply" button submits it. In the sheet it only reports the
 * choices, and the sheet's own button applies them.
 */
export function ShopFilters({
  query,
  occasions,
  occasionCounts,
  currency,
  basePath,
  idPrefix,
  onDraftChange,
  onApply,
  formId,
  className,
}: ShopFiltersProps) {
  const t = useTranslations("filters");
  const tColors = useTranslations("catalog.colors");
  const tSearch = useTranslations("search");
  const format = useFormatter();

  // Follow the address: when the query changes (a chip removed, Back pressed), reset the form.
  const queryKey = `${toQueryString(query)}|${query.invalidInput.min}|${query.invalidInput.max}`;
  const [state, setState] = useState<FormState>(() => stateFrom(query));
  const [stateKey, setStateKey] = useState(queryKey);
  if (stateKey !== queryKey) {
    setStateKey(queryKey);
    setState(stateFrom(query));
  }

  function update(next: FormState) {
    setState(next);
    onDraftChange?.(queryFrom(next, query));
  }

  function handlePriceChange(end: "min" | "max") {
    return (event: ChangeEvent<HTMLInputElement>) => {
      update({ ...state, [end]: event.target.value });
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!onApply) return;
    event.preventDefault();
    onApply(queryFrom(state, query));
  }

  const minInvalid = query.problems.min && state.min === query.invalidInput.min;
  const maxInvalid = query.problems.max && state.max === query.invalidInput.max;
  const hintId = `${idPrefix}-price-hint`;
  const errorId = `${idPrefix}-price-error`;

  return (
    <form
      id={formId}
      action={basePath}
      method="get"
      onSubmit={handleSubmit}
      data-slot="shop-filters"
      className={cn("flex flex-col gap-8", className)}
    >
      {query.qDisplay ? <input type="hidden" name="q" value={query.qDisplay} /> : null}
      {query.sort !== DEFAULT_SORT ? <input type="hidden" name="sort" value={query.sort} /> : null}

      <fieldset>
        <legend className={LEGEND_CLASSES}>{t("occasion")}</legend>
        {/* 44 px rows, closed up so the boxes stand as far apart as on the board. */}
        <div className="-my-[9px] flex flex-col">
          {occasions.map((occasion) => {
            const id = `${idPrefix}-occasion-${occasion.slug}`;
            const count = occasionCounts[occasion.slug];
            return (
              <label
                key={occasion.slug}
                htmlFor={id}
                data-empty={count === 0 || undefined}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] leading-[1.45] text-ink transition-colors duration-150 hover:text-primary data-empty:text-muted-foreground"
              >
                <input
                  id={id}
                  type="checkbox"
                  name="occasion"
                  value={occasion.slug}
                  checked={state.occasions.includes(occasion.slug)}
                  onChange={(event) =>
                    update({ ...state, occasions: toggle(state.occasions, occasion.slug, event.target.checked) })
                  }
                  className="size-5 shrink-0 cursor-pointer accent-primary"
                />
                <span>{occasion.name}</span>
                <span aria-hidden="true" data-slot="occasion-count" className="label-text ms-auto text-muted-foreground tabular-nums">
                  {formatCount(format, count)}
                </span>
                <span className="sr-only">{tSearch("resultCount", { count })}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {RULE}
      <fieldset>
        <legend className={LEGEND_CLASSES}>{t("color")}</legend>
        <div className="flex flex-wrap gap-2">
          {COLOR_KEYS.map((color) => (
            <ChipCheckbox
              key={color}
              id={`${idPrefix}-color-${color}`}
              name="color"
              value={color}
              color={color}
              checked={state.colors.includes(color)}
              onChange={(event) =>
                update({ ...state, colors: toggle(state.colors, color, event.target.checked) })
              }
            >
              {tColors(color)}
            </ChipCheckbox>
          ))}
        </div>
      </fieldset>
      {RULE}
      <fieldset aria-describedby={hintId}>
        <legend className={cn(LEGEND_CLASSES, "mb-[6px]")}>{t("price")}</legend>
        <p id={hintId} className="mb-[14px] text-[13px] leading-[1.45] text-muted-foreground">
          {t("priceHint", { currency })}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {(["min", "max"] as const).map((end) => {
            const id = `${idPrefix}-price-${end}`;
            const invalid = end === "min" ? minInvalid : maxInvalid;
            return (
              <div key={end} className="flex min-w-0 flex-col gap-[6px]">
                <label htmlFor={id} className="text-sm font-medium">
                  {end === "min" ? t("priceMin") : t("priceMax")}
                </label>
                <input
                  id={id}
                  name={end}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={PRICE_INPUT_MAX_LENGTH}
                  value={state[end]}
                  onChange={handlePriceChange(end)}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? `${hintId} ${errorId}` : hintId}
                  className="h-[52px] w-full min-w-0 rounded-md border border-input bg-card px-[14px] text-base tabular-nums transition-[border-color,box-shadow] duration-150 hover:border-ink focus-visible:border-primary aria-invalid:border-destructive"
                />
              </div>
            );
          })}
        </div>
        {minInvalid || maxInvalid ? (
          <p id={errorId} className="mt-[6px] text-[13px] text-destructive" data-slot="price-error">
            {t("priceInvalid")}
          </p>
        ) : null}
      </fieldset>

      <Button
        type="submit"
        variant="outline"
        data-slot="filters-apply"
        className={cn(onApply && "hidden")}
      >
        {t("apply")}
      </Button>
    </form>
  );
}
