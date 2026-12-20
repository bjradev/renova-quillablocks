import {
  formatCurrencyCop,
  sumAmountCop,
  type Campaign,
  type CampaignMoneyItem,
} from "@/lib/campaigns";

export type WalletCurrency = "USDC" | "COP";

export const COP_PER_USDC = 4_000;

export function copToUsdc(amountCop: number): number {
  return amountCop / COP_PER_USDC;
}

export function formatCurrencyUsdc(amountUsdc: number): string {
  const rounded = Math.round(amountUsdc * 100) / 100;
  const formatted = new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `${formatted} USDC`;
}

export function formatWalletAmount(
  amountCop: number,
  currency: WalletCurrency,
): string {
  return currency === "USDC"
    ? formatCurrencyUsdc(copToUsdc(amountCop))
    : formatCurrencyCop(amountCop);
}

export function formatWalletEquivalent(
  amountCop: number,
  primaryCurrency: WalletCurrency,
): string {
  return primaryCurrency === "USDC"
    ? `≈ ${formatCurrencyCop(amountCop)} COP`
    : `≈ ${formatCurrencyUsdc(copToUsdc(amountCop))}`;
}

export type InstitutionWalletMovementKind = "donation" | "milestone";

export interface InstitutionWalletMovement {
  id: string;
  kind: InstitutionWalletMovementKind;
  title: string;
  campaignId: string;
  campaignTitle: string;
  amountCop: number;
  occurredAt: string;
}

export interface InstitutionWalletSummary {
  availableCop: number;
  heldCop: number;
  receivedCop: number;
  movements: InstitutionWalletMovement[];
}

const EMPTY_WALLET: InstitutionWalletSummary = {
  availableCop: 0,
  heldCop: 0,
  receivedCop: 0,
  movements: [],
};

const RECENT_MOVEMENT_LIMIT = 6;

export const WALLET_MOVEMENT_KIND_LABEL: Record<
  InstitutionWalletMovementKind,
  string
> = {
  donation: "Donación",
  milestone: "Pago de hito",
};

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00`);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function payableMilestones(campaign: Campaign): CampaignMoneyItem[] {
  if (campaign.status === "completed") return campaign.paymentMilestones;
  if (campaign.status === "awaiting_evidence") {
    return campaign.paymentMilestones.slice(0, -1);
  }
  return [];
}

function paidMilestones(campaign: Campaign): CampaignMoneyItem[] {
  const paid: CampaignMoneyItem[] = [];
  let remaining = campaign.raisedCop;

  for (const milestone of payableMilestones(campaign)) {
    if (remaining < milestone.amountCop) break;
    paid.push(milestone);
    remaining -= milestone.amountCop;
  }

  return paid;
}

function campaignMovements(campaign: Campaign): InstitutionWalletMovement[] {
  if (campaign.raisedCop <= 0) return [];

  const donations: InstitutionWalletMovement[] = [
    {
      id: `${campaign.id}-donation`,
      kind: "donation",
      title: "Donación recibida",
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      amountCop: campaign.raisedCop,
      occurredAt: campaign.createdAt,
    },
  ];

  const payouts = paidMilestones(campaign).map((milestone, index) => ({
    id: `${campaign.id}-${milestone.id}`,
    kind: "milestone" as const,
    title: "Pago de hito",
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    amountCop: milestone.amountCop,
    occurredAt: addDays(campaign.createdAt, index + 1),
  }));

  return [...donations, ...payouts];
}

export function listInstitutionWalletMovements(
  approved: boolean,
  campaigns: Campaign[],
): InstitutionWalletMovement[] {
  if (!approved) return [];

  return campaigns
    .flatMap(campaignMovements)
    .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt));
}

export function summarizeInstitutionWallet(
  approved: boolean,
  campaigns: Campaign[],
): InstitutionWalletSummary {
  if (!approved) return EMPTY_WALLET;

  const receivedCop = campaigns.reduce(
    (sum, campaign) => sum + campaign.raisedCop,
    0,
  );
  const availableCop = campaigns.reduce(
    (sum, campaign) => sum + sumAmountCop(paidMilestones(campaign)),
    0,
  );

  return {
    availableCop,
    heldCop: receivedCop - availableCop,
    receivedCop,
    movements: listInstitutionWalletMovements(approved, campaigns).slice(
      0,
      RECENT_MOVEMENT_LIMIT,
    ),
  };
}

export function formatWalletMovementDate(value: string): string {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(
    new Date(`${value}T12:00:00`),
  );
}
