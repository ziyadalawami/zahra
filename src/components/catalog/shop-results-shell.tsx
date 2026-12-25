"use client";

import { createContext, useContext, useTransition, type ReactNode, type TransitionStartFunction } from "react";
import { cn } from "@/lib/utils";

const ShopTransitionContext = createContext<TransitionStartFunction | null>(null);

/**
 * Starts a navigation that changes the shop results, which show a pending state. Outside
 * `ShopResultsShell` (the style guide) it is a plain transition.
 */
export function useShopTransition(): TransitionStartFunction {
  const shared = useContext(ShopTransitionContext);
  const [, startLocalTransition] = useTransition();
  return shared ?? startLocalTransition;
}

type ShopResultsShellProps = {
  /** The server-rendered results. */
  children: ReactNode;
  className?: string;
};

/**
 * Shares one pending state between the shop's filter controls and the server-rendered results
 * (specs/005-shop-discovery research R6, contracts/ui-discovery.md `ShopResultsShell`). While a
 * filter change is loading, the old results stay on screen, dimmed, marked `aria-busy`, with a
 * thin progress bar, instead of disappearing (constitution III).
 */
export function ShopResultsShell({ children, className }: ShopResultsShellProps) {
  const [isPending, startShopTransition] = useTransition();

  return (
    <ShopTransitionContext.Provider value={startShopTransition}>
      <div className={className}>
        <div
          data-slot="shop-results"
          aria-busy={isPending || undefined}
          className="relative"
        >
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 -top-3 h-0.5 overflow-hidden rounded-full bg-primary/15 opacity-0 transition-opacity duration-200",
              isPending && "opacity-100",
            )}
          >
            <div
              className={cn(
                "h-full w-1/3 rounded-full bg-primary motion-reduce:w-full motion-reduce:animate-none",
                isPending && "animate-[shop-progress_1.1s_ease-in-out_infinite]",
              )}
            />
          </div>
          <div
            className={cn(
              "transition-opacity duration-200",
              isPending && "opacity-50 motion-reduce:opacity-60",
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </ShopTransitionContext.Provider>
  );
}
