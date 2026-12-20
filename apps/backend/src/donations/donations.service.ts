import { Inject, Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { STELLAR_NETWORK } from '../config/env.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import { StellarService } from '../stellar/stellar.service.js';
import type { PreparedTransaction } from '../stellar/transactions.service.js';
import { TrustlessWorkService } from '../stellar/trustless-work.service.js';

const MESSAGES: Record<string, string> = {
  CAMPAIGN_NOT_FOUND: 'Esa campaña no existe.',
  CAMPAIGN_CLOSED: 'Esta campaña ya no recibe donaciones.',
  ESCROW_NOT_READY:
    'Esta campaña todavía no activa su fondo protegido. Vuelve pronto.',
  WALLET_MISSING:
    'Tu billetera todavía se está creando. Espera unos segundos e inténtalo de nuevo.',
  AMOUNT_EXCEEDS_GOAL:
    'Ese monto supera lo que falta para la meta. Elige un aporte menor.',
};

const quoteSchema = z.object({
  contractId: z.string(),
  signer: z.string(),
  amountUsdc: z.number().positive(),
  transactionId: z.uuid().nullable(),
});

@Injectable()
export class DonationsService {
  private readonly logger = new Logger(DonationsService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
    private readonly stellar: StellarService,
    private readonly trustlessWork: TrustlessWorkService,
  ) {}

  /** Prepara el pago al escrow. La donación nace pendiente hasta verla en la red. */
  async prepare(
    identity: PollarIdentity,
    campaignId: string,
    amountCop: number,
  ): Promise<PreparedTransaction> {
    const { id: userId } = await this.accounts.openSession(identity);
    const quote = await this.create(userId, campaignId, amountCop);
    const unsignedXdr = await this.trustlessWork.fund(
      quote.contractId,
      quote.signer,
      quote.amountUsdc,
    );
    const donation = await this.create(
      userId,
      campaignId,
      amountCop,
      this.stellar.hashOf(unsignedXdr),
    );
    return { transactionId: donation.transactionId!, unsignedXdr };
  }

  async listMine(identity: PollarIdentity) {
    const { id } = await this.accounts.openSession(identity);
    const { data, error } = await this.db.rpc('list_user_donations', {
      p_user_id: id,
    });
    if (error) {
      throw toHttpException(this.logger, 'list_user_donations', error, {});
    }
    return data;
  }

  private async create(
    userId: string,
    campaignId: string,
    amountCop: number,
    txHash?: string,
  ) {
    const { data, error } = await this.db.rpc('create_donation', {
      p_user_id: userId,
      p_campaign_id: campaignId,
      p_amount_cop: amountCop,
      p_network: STELLAR_NETWORK,
      ...(txHash ? { p_tx_hash: txHash } : {}),
    });
    if (error) {
      throw toHttpException(this.logger, 'create_donation', error, MESSAGES);
    }
    return quoteSchema.parse(data);
  }
}
