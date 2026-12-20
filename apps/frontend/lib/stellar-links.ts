const EXPLORER_URL = "https://stellar.expert/explorer/testnet";

export function getTransactionUrl(hash: string) {
  return `${EXPLORER_URL}/tx/${hash}`;
}

export function getContractUrl(contractId: string) {
  return `${EXPLORER_URL}/contract/${contractId}`;
}

/** Wallet de Stellar para el navegador, antes llamada Freighter. */
export const VARIAL_URL = "https://varialwallet.com";

/** Entrega USDC de prueba para testnet. */
export const USDC_FAUCET_URL = "https://faucet.circle.com";
export const USDC_ISSUER =
  "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
