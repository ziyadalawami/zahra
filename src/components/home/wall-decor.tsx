import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import crimson from "@/assets/images/shelf/crimson-bloom-basket.webp";
import crimsonShadow from "@/assets/images/shelf/crimson-bloom-basket-shadow.webp";
import evergreen from "@/assets/images/shelf/evergreen-desk-plant.webp";
import evergreenShadow from "@/assets/images/shelf/evergreen-desk-plant-shadow.webp";
import leafShadow from "@/assets/images/shelf/leaf-shadow.webp";
import harvest from "@/assets/images/shelf/ranunculus-harvest-basket.webp";
import harvestShadow from "@/assets/images/shelf/ranunculus-harvest-basket-shadow.webp";
import windowLight from "@/assets/images/shelf/window-light.webp";
import haworthia from "@/assets/images/shelf/zebra-haworthia-pot.webp";
import haworthiaShadow from "@/assets/images/shelf/zebra-haworthia-pot-shadow.webp";
import { cn } from "@/lib/utils";

/**
 * What hangs and stands along the home page's walls (specs/030-home-depth-motion FR-011, mock
 * `.wall-leaf`, `.wall-light`, `.thing`): pictures only, hidden from screen readers and taking no
 * clicks. The shadows sway slowly until the visitor pauses them (`ShelfPause`) or they leave the
 * screen (`SwayRest`). CSS in globals.css under "Walls".
 */

/** A soft shadow of leaves. It grows from one side of its section; `className` places it. */
export function WallLeaf({ side, className }: { side: "start" | "end"; className: string }) {
  return (
    <div aria-hidden="true" data-sway="" className={cn("wall-leaf", side === "end" && "wall-leaf-end", className)}>
      {/* The picture is a blur, so a small file is enough at any size. */}
      <Image src={leafShadow} alt={""} sizes="384px" className="size-full" />
    </div>
  );
}

/** Light falling through an arched window. */
export function WindowLight({ className }: { className: string }) {
  return (
    <div aria-hidden="true" data-sway="" className={cn("wall-light", className)}>
      <Image src={windowLight} alt={""} sizes="384px" className="size-full" />
    </div>
  );
}

const PLANTS = {
  evergreen: { picture: evergreen, shadow: evergreenShadow },
  crimson: { picture: crimson, shadow: crimsonShadow },
  harvest: { picture: harvest, shadow: harvestShadow },
  haworthia: { picture: haworthia, shadow: haworthiaShadow },
} as const satisfies Record<string, { picture: StaticImageData; shadow: StaticImageData }>;

export type RowPlant = {
  plant: keyof typeof PLANTS;
  /** Heights in the mock's units; without `phone` it stands on the desktop only. */
  phone?: number;
  desktop: number;
};

/** Plants standing side by side, their feet on the foot of the row. */
export function PlantRow({ plants, className }: { plants: readonly RowPlant[]; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex items-end gap-[calc(10*var(--u))]", className)}>
      {plants.map(({ plant, phone, desktop }) => {
        const { picture, shadow } = PLANTS[plant];
        return (
          <span
            key={plant}
            className={cn("wall-plant", phone === undefined && "hidden lg:block")}
            style={{ "--h-phone": phone ?? 0, "--h-desktop": desktop, "--ratio": picture.width / picture.height } as CSSProperties}
          >
            <Image src={shadow} alt={""} className="cast-shadow" />
            <span className="shelf-foot" />
            <Image src={picture} alt={""} sizes="(min-width: 1024px) 280px, 160px" className="absolute inset-0 size-full" />
          </span>
        );
      })}
    </div>
  );
}
