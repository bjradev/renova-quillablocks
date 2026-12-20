import {
  formatCurrencyCop,
  sumAmountCop,
  type Campaign,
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
  txHash: string | null;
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
  milestone: "Pago de entregable",
};

function campaignMovements(campaign: Campaign): InstitutionWalletMovement[] {
  const donations = campaign.donations.map((donation) => ({
    id: donation.id,
    kind: "donation" as const,
    title: "Donación recibida",
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    amountCop: donation.amountCop,
    occurredAt: donation.confirmedAt,
    txHash: donation.txHash,
  }));
  const payouts = campaign.paymentMilestones.flatMap((milestone) =>
    milestone.releasedAt
      ? [
          {
            id: milestone.id,
            kind: "milestone" as const,
            title: milestone.title,
            campaignId: campaign.id,
            campaignTitle: campaign.title,
            amountCop: milestone.amountCop,
            occurredAt: milestone.releasedAt,
            txHash: milestone.releaseTxHash,
          },
        ]
      : [],
  );
  return [...donations, ...payouts];
}

function releasedCop(campaign: Campaign): number {
  return sumAmountCop(
    campaign.paymentMilestones.filter((item) => item.status === "released"),
  );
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
    (sum, campaign) => sum + releasedCop(campaign),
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
    new Date(value),
  );
}
