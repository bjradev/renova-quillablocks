import { RiVerifiedBadgeFill } from "@remixicon/react";
import { cx } from "@/utils/cx";

export function InstitutionSeal({ className }: { className?: string }) {
  return (
    <RiVerifiedBadgeFill
      className={cx("size-4 shrink-0 text-accent-600", className)}
      aria-label="Sello Renova"
    />
  );
}
