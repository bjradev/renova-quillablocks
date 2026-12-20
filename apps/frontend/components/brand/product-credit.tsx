import Link from "next/link";
import { cx } from "@/utils/cx";

const ORG_HREF = "https://reciclandosonrisas.com/";

export function ProductCredit({ className }: { className?: string }) {
  return (
    <p
      className={cx(
        "flex flex-wrap items-center gap-x-1 text-caption-2-regular text-text-tertiary",
        className,
      )}
    >
      <span>Impulsado por</span>
      <Link
        href={ORG_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-sm text-text-secondary underline-offset-2 outline-none transition-colors duration-150 hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        Reciclando Sonrisas
      </Link>
      <span>· 2026-2027</span>
    </p>
  );
}
