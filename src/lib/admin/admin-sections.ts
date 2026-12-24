import {
  ChartColumnIcon,
  GiftIcon,
  LayoutGridIcon,
  LeafIcon,
  PackageIcon,
  StarIcon,
  TagIcon,
  TruckIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { AdminCounts } from "./admin-counts";

/** The admin sections in the menu's order (specs/029-admin-pages FR-013, the boards' menu). */
export const ADMIN_SECTIONS = [
  { key: "dashboard", href: "/admin", icon: ChartColumnIcon },
  { key: "orders", href: "/admin/orders", icon: PackageIcon, count: "pendingOrders" },
  { key: "customers", href: "/admin/customers", icon: UsersIcon },
  { key: "products", href: "/admin/products", icon: LeafIcon },
  { key: "categories", href: "/admin/categories", icon: LayoutGridIcon },
  { key: "occasions", href: "/admin/occasions", icon: GiftIcon },
  { key: "delivery", href: "/admin/delivery", icon: TruckIcon },
  { key: "reviews", href: "/admin/reviews", icon: StarIcon, count: "reviewsAwaiting" },
  { key: "coupons", href: "/admin/coupons", icon: TagIcon },
] as const satisfies readonly { key: string; href: string; icon: LucideIcon; count?: keyof AdminCounts }[];

export type AdminSection = (typeof ADMIN_SECTIONS)[number]["key"];
