import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import type { Enums } from '../database/database.types.js';
import { StellarService } from './stellar.service.js';
import { TrustlessWorkService } from './trustless-work.service.js';

const SWEEP_MS = 60_000;
/** Cubre de sobra el tiempo en que una transacción firmada todavía puede entrar. */
const SWEEP_WINDOW_MS = 2 * 60 * 60_000;
const UNIQUE_VIOLATION = '23505';
/** Pasado este tiempo, una transacción que no está en la red ya no va a entrar. */
const EXPIRES_MS: Record<Enums<'chain_transaction_kind'>, number> = {
  deploy: 10 * 60_000,
  approve: 10 * 60_000,
  release: 10 * 60_000,
  fund: 60 * 60_000,
  submit_evidence: 60 * 60_000,
  dispute: 60 * 60_000,
  resolve: 60 * 60_000,
};

export interface PreparedTransaction {
  transactionId: string;
  unsignedXdr: string;
}
type ChainTransaction = {
  id: string;
  kind: Enums<'chain_transaction_kind'>;
  status: Enums<'chain_transaction_status'>;
  tx_hash: string | null;
  created_at: string;
  indexed_at: string | null;
};
const COLUMNS = 'id, kind, status, tx_hash, created_at, indexed_at';

/**
 * Libro de transacciones. La app nunca decide si algo se pagó: aquí se busca en la red
 * la misma transacción que se preparó, y solo entonces se marca como confirmada.
 */
@Injectable()
export class TransactionsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TransactionsService.name);
  private timer?: NodeJS.Timeout;

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
    private readonly stellar: StellarService,
    private readonly trustlessWork: TrustlessWorkService,
  ) {}

  /** Termina lo que quedó a medias, por ejemplo si alguien cerró la pestaña al donar. */
  onModuleInit() {
    this.timer = setInterval(() => void this.sweep(), SWEEP_MS);
    this.timer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  /** Registra una transacción recién preparada, antes de que alguien la firme. */
  async record(input: {
    escrowId: string;
    milestoneId?: string;
    kind: Enums<'chain_transaction_kind'>;
    signer: string;
    userId: string;
    unsignedXdr: string;
  }): Promise<PreparedTransaction> {
    const { data, error } = await this.db
      .from('chain_transactions')
      .insert({
        escrow_id: input.escrowId,
        milestone_id: input.milestoneId ?? null,
        kind: input.kind,
        signer_address: input.signer,
        requested_by: input.userId,
        tx_hash: this.stellar.hashOf(input.unsignedXdr),
      })
      .select('id')
      .single();
    if (error?.code === UNIQUE_VIOLATION) {
      throw new ConflictException(
        'Ya hay una firma en curso para este paso. Espera unos minutos.',
      );
    }
    if (error) {
      throw toHttpException(this.logger, 'chain_transactions', error, {});
    }
    return { transactionId: data.id, unsignedXdr: input.unsignedXdr };
  }

  async confirm(identity: PollarIdentity, id: string, hint?: string) {
    const transaction = await this.getOwn(identity, id);
    return { status: await this.reconcile(transaction, hint) };
  }

  /** La persona rechazó la firma: se libera el paso, salvo que sí haya llegado a la red. */
  async cancel(identity: PollarIdentity, id: string) {
    const transaction = await this.getOwn(identity, id);
    const status = await this.reconcile(transaction);
    if (status === 'pending') await this.fail(id, 'Firma cancelada');
    return { status: status === 'pending' ? ('failed' as const) : status };
  }

  /** Devuelve el estado real de una firma que quedó pendiente. */
  async resolvePending(id: string) {
    const { data, error } = await this.db
      .from('chain_transactions')
      .select(COLUMNS)
      .eq('id', id)
      .single();
    if (error) {
      throw toHttpException(this.logger, 'chain_transactions', error, {});
    }
    return this.reconcile(data);
  }

  private async getOwn(identity: PollarIdentity, id: string) {
    const { id: userId } = await this.accounts.openSession(identity);
    const { data, error } = await this.db
      .from('chain_transactions')
      .select(COLUMNS)
      .eq('id', id)
      .eq('requested_by', userId)
      .maybeSingle();
    if (error) {
      throw toHttpException(this.logger, 'chain_transactions', error, {});
    }
    if (!data) throw new NotFoundException('Esa transacción no existe.');
    return data;
  }

  private async reconcile(
    transaction: ChainTransaction,
    hint?: string,
  ): Promise<ChainTransaction['status']> {
    if (transaction.status === 'confirmed' || !transaction.tx_hash) {
      if (transaction.status === 'confirmed' && !transaction.indexed_at) {
        await this.index(transaction);
      }
      return transaction.status;
    }
    const found = await this.stellar.find(transaction.tx_hash, hint);
    // Una firma que pareció fallar pudo llegar a la red: si está, cuenta.
    if (transaction.status === 'failed' && !found?.successful) return 'failed';
    if (!found) {
      const age = Date.now() - new Date(transaction.created_at).getTime();
      if (age < EXPIRES_MS[transaction.kind]) return 'pending';
      await this.fail(transaction.id, 'No llegó a la red');
      return 'failed';
    }
    if (!found.successful) {
      await this.fail(transaction.id, 'La red la rechazó');
      return 'failed';
    }

    let contractId: string | null = null;
    if (transaction.kind === 'deploy') {
      contractId = await this.stellar.getDeployedContract(found.hash);
      // El RPC puede ir unos segundos detrás de Horizon: se vuelve a intentar después.
      if (!contractId) {
        this.logger.warn(`Sin contrato todavía para ${found.hash}`);
        return 'pending';
      }
    }
    const { error } = await this.db.rpc('confirm_chain_transaction', {
      p_transaction_id: transaction.id,
      p_tx_hash: found.hash,
      p_contract_id: contractId as string,
    });
    if (error) {
      throw toHttpException(
        this.logger,
        'confirm_chain_transaction',
        error,
        {},
      );
    }
    await this.index(transaction);
    return 'confirmed';
  }

  /** Si Trustless Work no responde, la revisión periódica lo vuelve a intentar. */
  private async index(transaction: ChainTransaction) {
    try {
      await this.trustlessWork.index(transaction.tx_hash as string);
    } catch (error) {
      this.logger.warn(
        `Trustless Work no indexó ${transaction.id}: ${String(error)}`,
      );
      return;
    }
    const { error } = await this.db
      .from('chain_transactions')
      .update({ indexed_at: new Date().toISOString() })
      .eq('id', transaction.id);
    if (error) {
      throw toHttpException(this.logger, 'chain_transactions', error, {});
    }
  }

  private async fail(id: string, message: string) {
    const { error } = await this.db.rpc('fail_chain_transaction', {
      p_transaction_id: id,
      p_message: message,
    });
    if (error) {
      throw toHttpException(this.logger, 'fail_chain_transaction', error, {});
    }
  }

  private async sweep() {
    try {
      const { data, error } = await this.db
        .from('chain_transactions')
        .select(COLUMNS)
        // Pendientes, fallidas que pudieron entrar, y confirmadas que falta indexar.
        .is('indexed_at', null)
        .gt('created_at', new Date(Date.now() - SWEEP_WINDOW_MS).toISOString())
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw new Error(error.message);
      for (const transaction of data) await this.reconcile(transaction);
    } catch (error) {
      this.logger.warn(`Revisión de pendientes: ${String(error)}`);
    }
  }
}
