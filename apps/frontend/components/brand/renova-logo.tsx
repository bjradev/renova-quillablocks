/* eslint-disable @next/next/no-img-element */
import { cx } from "@/utils/cx";

export interface RenovaLogoProps {
  /**
   * - `full`: Full wordmark (`renova.png` in light mode, `renova-white.png` in dark mode).
   * - `responsive`: Compact isotipo (`standalone-renova.png`) on mobile, full wordmark from `sm` up.
   * - `mark`: Standalone isotipo (`standalone-renova.png`).
   * - `white`: Negative full wordmark (`renova-white.png`) for dark or media surfaces.
   */
  variant?: "full" | "responsive" | "mark" | "white";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const fullHeight = {
  sm: "h-6 w-auto",
  md: "h-7 w-auto",
  lg: "h-9 w-auto",
} as const;

const markSize = {
  sm: "size-7",
  md: "size-8",
  lg: "size-10",
} as const;

export function RenovaLogo({
  variant = "full",
  size = "md",
  className,
}: RenovaLogoProps) {
  if (variant === "mark") {
    return (
      <img
        src="/standalone-renova.png"
        alt="Renova"
        decoding="async"
        className={cx("shrink-0 object-contain", markSize[size], className)}
      />
    );
  }

  if (variant === "white") {
    return (
      <img
        src="/renova-white.png"
        alt="Renova"
        decoding="async"
        className={cx("shrink-0 object-contain", fullHeight[size], className)}
      />
    );
  }

  if (variant === "responsive") {
    return (
      <span className={cx("inline-flex shrink-0 items-center", className)}>
        <img
          src="/standalone-renova.png"
          alt="Renova"
          decoding="async"
          className={cx("object-contain sm:hidden", markSize[size])}
        />
        <span className="hidden sm:inline-flex sm:items-center">
          <img
            src="/renova.png"
            alt="Renova"
            decoding="async"
            className={cx("theme-logo-light object-contain", fullHeight[size])}
          />
          <img
            src="/renova-white.png"
            alt="Renova"
            decoding="async"
            className={cx("theme-logo-dark object-contain", fullHeight[size])}
          />
        </span>
      </span>
    );
  }

  return (
    <span className={cx("inline-flex shrink-0 items-center", className)}>
      <img
        src="/renova.png"
        alt="Renova"
        decoding="async"
        className={cx("theme-logo-light object-contain", fullHeight[size])}
      />
      <img
        src="/renova-white.png"
        alt="Renova"
        decoding="async"
        className={cx("theme-logo-dark object-contain", fullHeight[size])}
      />
    </span>
  );
}
