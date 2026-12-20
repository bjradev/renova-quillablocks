import { USDC_ISSUER } from "@/lib/stellar-links";

const HORIZON_URL = "https://horizon-testnet.stellar.org";
const FRIENDBOT_URL = "https://friendbot.stellar.org";

export interface StellarAccount {
  /** La cuenta ya fue creada en la red. */
  exists: boolean;
  /** Acepta USDC. En Stellar cada cuenta lo activa una vez. */
  acceptsUsdc: boolean;
  usdc: number;
}

interface HorizonAccount {
  balances: {
    asset_code?: string;
    asset_issuer?: string;
    balance: string;
    selling_liabilities?: string;
  }[];
}

/** Lee la cuenta en la red. Sirve igual para la wallet de Pollar y para una externa. */
export async function fetchStellarAccount(
  address: string,
): Promise<StellarAccount> {
  const response = await fetch(`${HORIZON_URL}/accounts/${address}`);
  if (response.status === 404) {
    return { exists: false, acceptsUsdc: false, usdc: 0 };
  }
  if (!response.ok) throw new Error("No pudimos consultar tu saldo.");

  const { balances } = (await response.json()) as HorizonAccount;
  const usdc = balances.find(
    (item) => item.asset_code === "USDC" && item.asset_issuer === USDC_ISSUER,
  );
  return {
    exists: true,
    acceptsUsdc: Boolean(usdc),
    usdc: usdc
      ? Number(usdc.balance) - Number(usdc.selling_liabilities ?? 0)
      : 0,
  };
}

/** Crea la cuenta con XLM gratis. Solo existe en la red de prueba. */
export async function createTestAccount(address: string): Promise<void> {
  const response = await fetch(
    `${FRIENDBOT_URL}/?addr=${encodeURIComponent(address)}`,
  );
  if (!response.ok) {
    throw new Error("No pudimos activar tu wallet. Inténtalo de nuevo.");
  }
}
