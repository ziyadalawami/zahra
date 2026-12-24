import { ArchMark } from "@/components/brand/arch-mark";

/**
 * A letter coming out of its kraft envelope, over "Check your email" (specs/028-account-auth-errors
 * research R13, board `AuthCheckEmail`). Drawn with CSS; decoration.
 */
export function LetterDrawing() {
  return (
    <div aria-hidden="true" data-slot="letter-drawing" className="relative mx-auto mt-[34px] mb-7 h-[108px] w-[168px]">
      <div className="absolute inset-0 rounded-[4px] bg-kraft" />
      <div className="absolute inset-x-[10px] -top-[34px] h-24 rounded-[3px] bg-card p-3 shadow-[0_6px_14px_-8px_rgb(51_40_42/0.4)]">
        <ArchMark height={18} className="text-primary" />
        <span className="mt-[10px] block h-[3px] w-[70%] rounded-[2px] bg-pomegranate/15" />
        <span className="mt-[7px] block h-[3px] w-1/2 rounded-[2px] bg-pomegranate/15" />
      </div>
      <div className="absolute inset-0 rounded-[4px] bg-kraft-back [clip-path:polygon(0_18%,50%_62%,100%_18%,100%_100%,0_100%)]" />
    </div>
  );
}
