import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";
import { countAwaiting } from "@/lib/reviews/review-moderation-store";

export type AdminCounts = { pendingOrders: number; reviewsAwaiting: number };

/**
 * The numbers in the admin menu (specs/029-admin-pages FR-014, research R3). Overdue unpaid orders
 * are cancelled first, so they are never counted as Pending. Read once per request, however many
 * pieces ask. Only call it after `requireAdmin`.
 */
export const readAdminCounts = cache(async (): Promise<AdminCounts> => {
  await sweepOverduePayments("render");
  const [pendingOrders, reviewsAwaiting] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    countAwaiting(),
  ]);
  return { pendingOrders, reviewsAwaiting };
});
