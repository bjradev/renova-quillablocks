import { formatCompactCurrencyCop } from "@/lib/campaigns";

/** Compact COP label for chart axes and tight chips ($0, $20 k, $73,6 M). */
export function formatCompactCop(amount: number): string {
  return formatCompactCurrencyCop(amount);
}
