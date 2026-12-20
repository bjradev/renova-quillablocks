import Link from "next/link";
import { RiExternalLinkLine } from "@remixicon/react";
import { getTransactionUrl } from "@/lib/stellar-links";
import { cx } from "@/utils/cx";

/** Lleva a la transacción en el explorador de Stellar: cualquiera puede comprobarla. */
export function TransactionLink({
  hash,
  label = "Ver en la red",
  className,
}: {
  hash: string;
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href={getTransactionUrl(hash)}
      target="_blank"
      rel="noreferrer"
      className={cx(
        "inline-flex w-fit items-center gap-1 rounded-sm text-caption-1-semibold whitespace-nowrap text-accent-600 underline-offset-3 hover:underline",
        "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        className,
      )}
    >
      {label}
      <RiExternalLinkLine className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">(se abre en otra pestaña)</span>
    </Link>
  );
}
