export const STAGE_COLOR_TOKENS = [
  { color: "var(--color-chart-2)", activeColor: "var(--color-chart-2-active)" },
  { color: "var(--color-chart-6)", activeColor: "var(--color-chart-6-active)" },
  { color: "var(--color-chart-5)", activeColor: "var(--color-chart-5-active)" },
  { color: "var(--color-chart-3)", activeColor: "var(--color-chart-3-active)" },
  { color: "var(--color-chart-8)", activeColor: "var(--color-chart-8-active)" },
  { color: "var(--color-chart-1)", activeColor: "var(--color-chart-1-active)" },
] as const;

function shortCampaignTitle(title: string): string {
  const cleaned = title
    .replace(/^Restauración de\s+/i, "")
    .replace(/^Reapertura de\s+/i, "")
    .replace(/^Vivero comunitario de\s+/i, "Vivero ")
    .replace(/\s+en la\s+.*$/i, "")
    .trim();
  const label = cleaned.length > 0 ? cleaned : title;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function getCampaignColorPair(index: number) {
  return STAGE_COLOR_TOKENS[index % STAGE_COLOR_TOKENS.length];
}

export function formatShortCampaignLabel(title: string): string {
  return shortCampaignTitle(title);
}
