import type { OccasionView } from "@/lib/catalog/localize";
import { OccasionTile } from "./occasion-tile";

type OccasionGridProps = {
  occasions: readonly OccasionView[];
  /** Translated name of the list, for assistive tech. */
  label: string;
  /** Each occasion's product count, worded, by slug. */
  countLabels: ReadonlyMap<string, string>;
};

/**
 * The eight occasions on the overview page (specs/026-shop-and-product FR-019, board
 * `ShopOccasions`): two columns on phones, four from `lg`.
 */
export function OccasionGrid({ occasions, label, countLabels }: OccasionGridProps) {
  return (
    <ul
      data-slot="occasion-grid"
      aria-label={label}
      className="grid grid-cols-2 gap-x-3 gap-y-9 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16"
    >
      {occasions.map((occasion, index) => (
        <li key={occasion.slug} className="min-w-0">
          <OccasionTile occasion={occasion} number={index + 1} countLabel={countLabels.get(occasion.slug) ?? ""} />
        </li>
      ))}
    </ul>
  );
}
