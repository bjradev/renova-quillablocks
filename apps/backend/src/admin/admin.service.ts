import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { STELLAR_NETWORK } from '../config/env.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import {
  TransactionsService,
  type PreparedTransaction,
} from '../stellar/transactions.service.js';
import { TrustlessWorkService } from '../stellar/trustless-work.service.js';
import {
  milestonePaymentSchema,
  type CampaignReviewDto,
  type SealReviewDto,
  type SealStateDto,
  type SuspensionDto,
} from './admin.schemas.js';

const MESSAGES: Record<string, string> = {
  APPLICATION_NOT_FOUND: 'No encontramos esta solicitud.',
  APPLICATION_CLOSED: 'Esa solicitud ya fue revisada. Actualiza la página.',
  NOTES_REQUIRED: 'Escribe qué debe corregir la organización.',
  CAMPAIGN_NOT_FOUND: 'No encontramos esa campaña.',
  CAMPAIGN_WRONG_STATUS: 'Esa campaña ya fue revisada. Actualiza la página.',
  FILE_NOT_FOUND: 'Ese archivo ya no está en la evidencia.',
  EVIDENCE_CLOSED: 'Esa evidencia ya fue revisada. Actualiza la página.',
  EVIDENCE_APPROVED:
    'La evidencia ya está aprobada en la red. Solo falta liberar el pago.',
  EVIDENCE_NOT_REGISTERED:
    'La organización todavía no registra esta evidencia en la red.',
  APPROVAL_IN_PROGRESS:
    'Hay una aprobación en curso. Espera unos minutos y actualiza la página.',
  ESCROW_NOT_READY: 'Esta campaña todavía no tiene su fondo protegido.',
  MILESTONE_NOT_FUNDED: 'Este entregable todavía no tiene el dinero completo.',
  INSTITUTION_NOT_FOUND: 'No encontramos esa organización.',
  SEAL_UNCHANGED: 'El sello ya cambió. Actualiza la página.',
  SEAL_IN_REVIEW:
    'La organización volvió a pedir el sello. Revisa su solicitud en Sellos.',
  SUSPENSION_UNCHANGED: 'La suspensión ya cambió. Actualiza la página.',
  REASON_REQUIRED: 'Escribe el motivo.',
  WRONG_SIGNER:
    'Este fondo se creó con otra billetera de Renova. Entra con esa cuenta para firmar.',
};

/** Lo que hace el equipo de Renova. Cada método exige ser superadministrador. */
@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
    private readonly trustlessWork: TrustlessWorkService,
    private readonly transactions: TransactionsService,
  ) {}

  /** Totales y registros de toda la plataforma. */
  async getOverview(identity: PollarIdentity) {
    await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('get_admin_overview');
    if (error) throw this.toException('get_admin_overview', error);
    return data;
  }

  async getInstitution(identity: PollarIdentity, id: string) {
    await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('get_admin_institution', {
      p_institution_id: id,
    });
    if (error) throw this.toException('get_admin_institution', error);
    if (!data) throw new NotFoundException(MESSAGES.INSTITUTION_NOT_FOUND);
    return data;
  }

  async setSeal(identity: PollarIdentity, id: string, dto: SealStateDto) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { error } = await this.db.rpc('set_institution_seal', {
      p_reviewer_id: userId,
      p_institution_id: id,
      p_active: dto.active,
      p_reason: dto.active ? '' : dto.reason,
    });
    if (error) throw this.toException('set_institution_seal', error);
  }

  /** Por ahora es un aviso público: no detiene campañas ni pagos. */
  async setSuspension(
    identity: PollarIdentity,
    id: string,
    dto: SuspensionDto,
  ) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { error } = await this.db.rpc('set_institution_suspension', {
      p_reviewer_id: userId,
      p_institution_id: id,
      p_suspended: dto.suspended,
      p_reason: dto.suspended ? dto.reason : '',
    });
    if (error) throw this.toException('set_institution_suspension', error);
  }

  async listSeals(identity: PollarIdentity) {
    await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('list_seal_applications');
    if (error) throw this.toException('list_seal_applications', error);
    return data;
  }

  async getSealHistory(
    identity: PollarIdentity,
    id: string,
    page: number,
    pageSize: number,
  ) {
    await this.accounts.requireSuperAdmin(identity);
    const limit = Math.min(Math.max(pageSize, 1), 50);
    const current = Math.max(page, 1);
    const { data, error } = await this.db.rpc('get_seal_application_history', {
      p_application_id: id,
      p_limit: limit,
      p_offset: (current - 1) * limit,
    });
    if (error) throw this.toException('get_seal_application_history', error);
    return data;
  }

  async reviewSeal(identity: PollarIdentity, id: string, dto: SealReviewDto) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { error } = await this.db.rpc('review_seal_application', {
      p_reviewer_id: userId,
      p_application_id: id,
      p_approve: dto.decision === 'approved',
      p_notes: dto.decision === 'approved' ? '' : dto.notes,
    });
    if (error) throw this.toException('review_seal_application', error);
  }

  /** Devolver o rechazar. Aprobar va aparte, porque firma el fondo protegido. */
  async reviewCampaign(
    identity: PollarIdentity,
    id: string,
    dto: CampaignReviewDto,
  ) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { error } = await this.db.rpc('review_campaign', {
      p_reviewer_id: userId,
      p_campaign_id: id,
      p_decision: dto.decision,
      p_reason: dto.reason,
      p_details: dto.details,
    });
    if (error) throw this.toException('review_campaign', error);
  }

  async listEvidence(identity: PollarIdentity) {
    await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('list_evidence_queue');
    if (error) throw this.toException('list_evidence_queue', error);
    return data;
  }

  async setEvidenceVisibility(
    identity: PollarIdentity,
    fileId: string,
    isPublic: boolean,
  ) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { error } = await this.db.rpc('set_evidence_visibility', {
      p_reviewer_id: userId,
      p_file_id: fileId,
      p_is_public: isPublic,
    });
    if (error) throw this.toException('set_evidence_visibility', error);
  }

  async requestEvidenceChanges(
    identity: PollarIdentity,
    submissionId: string,
    notes: string,
  ) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { error } = await this.db.rpc('request_evidence_changes', {
      p_reviewer_id: userId,
      p_submission_id: submissionId,
      p_notes: notes,
    });
    if (error) throw this.toException('request_evidence_changes', error);
  }

  /**
   * Prepara la firma que sigue: aprobar la evidencia o, si ya está aprobada, liberar el
   * pago. Trustless Work exige las dos, en ese orden.
   */
  async preparePayment(
    identity: PollarIdentity,
    submissionId: string,
  ): Promise<PreparedTransaction> {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('get_milestone_payment', {
      p_reviewer_id: userId,
      p_submission_id: submissionId,
      p_network: STELLAR_NETWORK,
    });
    if (error) throw this.toException('get_milestone_payment', error);
    const payment = milestonePaymentSchema.parse(data);

    if (payment.pendingTransactionId) {
      const status = await this.transactions.resolvePending(
        payment.pendingTransactionId,
      );
      if (status !== 'failed') {
        throw new ConflictException(
          status === 'confirmed'
            ? 'Este paso ya está confirmado en la red. Actualiza la página.'
            : 'Ya hay una firma en curso para este entregable. Espera unos minutos.',
        );
      }
    }

    const unsignedXdr =
      payment.kind === 'approve'
        ? await this.trustlessWork.approveMilestone(
            payment.contractId,
            payment.signer,
            payment.onchainIndex,
          )
        : await this.trustlessWork.releaseMilestone(
            payment.contractId,
            payment.signer,
            payment.onchainIndex,
          );
    return this.transactions.record({
      escrowId: payment.escrowId,
      milestoneId: payment.milestoneId,
      kind: payment.kind,
      signer: payment.signer,
      userId,
      unsignedXdr,
    });
  }

  private toException(
    operation: string,
    error: { code: string; message: string },
  ) {
    return toHttpException(this.logger, operation, error, MESSAGES);
  }
}
