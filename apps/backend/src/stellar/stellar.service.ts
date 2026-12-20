import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  Networks,
  rpc,
  scValToNative,
  TransactionBuilder,
} from '@stellar/stellar-sdk';
import { z } from 'zod';

const HORIZON_URL = 'https://horizon-testnet.stellar.org';
const RPC_URL = 'https://soroban-testnet.stellar.org';
const TIMEOUT_MS = 10_000;
const CONTRACT_ID = /^C[A-Z2-7]{55}$/;

const horizonTransactionSchema = z.object({
  hash: z.string(),
  successful: z.boolean(),
  inner_transaction: z.object({ hash: z.string() }).optional(),
});

export interface ChainResult {
  /** Hash con el que la red registró la transacción (el externo si fue patrocinada). */
  hash: string;
  successful: boolean;
}

/** Lecturas de la red Stellar testnet. Nunca firma ni guarda llaves. */
@Injectable()
export class StellarService {
  private readonly logger = new Logger(StellarService.name);
  private readonly server = new rpc.Server(RPC_URL);

  /** Huella de una transacción. Firmarla o patrocinarla no la cambia. */
  hashOf(unsignedXdr: string): string {
    const transaction = TransactionBuilder.fromXDR(
      unsignedXdr,
      Networks.TESTNET,
    );
    return Buffer.from(transaction.hash()).toString('hex');
  }

  /**
   * Busca en la red la transacción que preparamos. `hint` es el hash que informó la
   * wallet: solo sirve para encontrarla, y se acepta si contiene la nuestra.
   */
  async find(hash: string, hint?: string): Promise<ChainResult | null> {
    for (const candidate of new Set([hash, hint ?? hash])) {
      const found = await this.fetchTransaction(candidate);
      if (
        found &&
        (found.hash === hash || found.inner_transaction?.hash === hash)
      ) {
        return { hash: found.hash, successful: found.successful };
      }
    }
    return null;
  }

  /** Dirección del contrato que creó una transacción de despliegue. */
  async getDeployedContract(hash: string): Promise<string | null> {
    const result = await this.server.getTransaction(hash);
    if (result.status !== rpc.Api.GetTransactionStatus.SUCCESS) return null;
    return result.returnValue
      ? findContractId(scValToNative(result.returnValue))
      : null;
  }

  private async fetchTransaction(hash: string) {
    let response: Response;
    try {
      response = await fetch(`${HORIZON_URL}/transactions/${hash}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      this.logger.error(`Horizon no respondió: ${String(error)}`);
      throw new ServiceUnavailableException(
        'La red Stellar no respondió. Inténtalo en un momento.',
      );
    }
    if (response.status === 404) return null;
    if (!response.ok) {
      this.logger.error(`Horizon respondió ${response.status}`);
      throw new ServiceUnavailableException(
        'La red Stellar no respondió. Inténtalo en un momento.',
      );
    }
    return horizonTransactionSchema.parse(await response.json());
  }
}

/** El despliegue devuelve la dirección sola o dentro de una lista. */
export function findContractId(value: unknown): string | null {
  if (typeof value === 'string') return CONTRACT_ID.test(value) ? value : null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findContractId(item);
      if (found) return found;
    }
  }
  return null;
}
