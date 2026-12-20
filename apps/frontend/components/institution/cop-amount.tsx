import { formatCompactCurrencyCop, formatCurrencyCop } from "@/lib/campaigns";

const COMPACT_FROM_COP = 1_000_000;

export function CopAmount({ amount }: { amount: number }) {
  if (Math.abs(amount) < COMPACT_FROM_COP) {
    return formatCurrencyCop(amount);
  }

  return (
    <>
      <span className="xl:hidden">{formatCompactCurrencyCop(amount)}</span>
      <span className="hidden xl:inline">{formatCurrencyCop(amount)}</span>
    </>
  );
}
