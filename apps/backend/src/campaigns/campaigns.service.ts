import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { COP_PER_USDC, STELLAR_NETWORK } from '../config/env.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import { TransactionsService } from '../stellar/transactions.service.js';
import { TrustlessWorkService } from '../stellar/trustless-work.service.js';
import {
  escrowPlanSchema,
  evidenceProofSchema,
  type CampaignDraftDto,
  type EvidenceDto,
  type ReviewResponseDto,
} from './campaigns.schemas.js';

/** Emisor de USDC de prueba (Circle) en testnet. */
const USDC_ISSUER = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';

const MESSAGES: Record<string, string> = {
  CAMPAIGN_NOT_FOUND: 'No encontramos esa campaña.',
  CAMPAIGN_WRONG_STATUS:
    'La campaña cambió de estado. Actualiza la página e inténtalo de nuevo.',
  SEAL_REQUIRED: 'Necesitas el Sello Renova para crear campañas.',
  FILE_NOT_FOUND: 'Uno de los archivos ya no está. Súbelo de nuevo.',
  CAMPAIGN_INCOMPLETE: 'Completa todos los pasos antes de enviar la campaña.',
  CAMPAIGN_SUMS_MISMATCH:
    'El presupuesto y los hitos deben sumar lo mismo que la meta.',
  ESCROW_EXISTS: 'El fondo protegido de esta campaña ya está activo.',
  RENOVA_WALLET_MISSING:
    'Tu cuenta de Renova todavía no tiene una billetera para firmar el fondo protegido.',
  PAYOUT_WALLET_MISSING:
    'La organización todavía no tiene una billetera para recibir los pagos.',
  MILESTONE_NOT_FOUND: 'Ese hito no existe.',
  MILESTONE_NOT_FUNDED: 'Este hito todavía no tiene el dinero completo.',
  EVIDENCE_ALREADY_SENT: 'Ya enviaste la evidencia de este hito.',
};

@Injectable()
export class CampaignsService {
  private readonly logger = new Logger(CampaignsService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
    private readonly trustlessWork: TrustlessWorkService,
    private readonly transactions: TransactionsService,
  ) {}

  async listPublic() {
    const { data, error } = await this.db.rpc('list_public_campaigns');
    if (error) throw this.toException('list_public_campaigns', error);
    return data;
  }

  async getStats() {
    const { data, error } = await this.db.rpc('get_platform_stats');
    if (error) throw this.toException('get_platform_stats', error);
    return data;
  }

  /** Lo que un donante puede saber de una organización antes de confiar en ella. */
  async getPublicInstitution(slug: string) {
    const { data, error } = await this.db.rpc('get_public_institution', {
      p_slug: slug,
    });
    if (error) throw this.toException('get_public_institution', error);
    if (!data) throw new NotFoundException('No encontramos esa organización.');
    return data;
  }

  async listRenovaDonations() {
    const { data, error } = await this.db.rpc('list_renova_donations');
    if (error) throw this.toException('list_renova_donations', error);
    return data;
  }

  async listMine(identity: PollarIdentity) {
    const { institutionId } = await this.accounts.requireInstitution(identity);
    const { data, error } = await this.db.rpc('list_institution_campaigns', {
      p_institution_id: institutionId,
    });
    if (error) throw this.toException('list_institution_campaigns', error);
    return data;
  }

  async saveDraft(
    identity: PollarIdentity,
    dto: CampaignDraftDto,
    campaignId?: string,
  ) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const covers = this.db.storage
      .from('campaign-images')
      .getPublicUrl(`${institutionId}/`).data.publicUrl;
    if (dto.imageUrl && !dto.imageUrl.startsWith(covers)) {
      throw new BadRequestException('Sube la foto del proyecto de nuevo.');
    }
    const { data, error } = await this.db.rpc('save_campaign_draft', {
      p_user_id: userId,
      p_institution_id: institutionId,
      // Los tipos generados no marcan como opcionales los parámetros que aceptan null.
      p_campaign_id: (campaignId ?? null) as string,
      p_draft: dto,
    });
    if (error) throw this.toException('save_campaign_draft', error);
    return { id: data };
  }

  async deleteDraft(identity: PollarIdentity, campaignId: string) {
    const { institutionId } = await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('delete_campaign_draft', {
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
    });
    if (error) throw this.toException('delete_campaign_draft', error);
  }

  async submit(identity: PollarIdentity, campaignId: string) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('submit_campaign', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
    });
    if (error) throw this.toException('submit_campaign', error);
  }

  async respondReview(
    identity: PollarIdentity,
    campaignId: string,
    dto: ReviewResponseDto,
  ) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('respond_campaign_review', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
      p_message: dto.message,
      p_file_ids: dto.fileIds,
    });
    if (error) throw this.toException('respond_campaign_review', error);
  }

  async finish(identity: PollarIdentity, campaignId: string) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('finish_campaign', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
    });
    if (error) throw this.toException('finish_campaign', error);
  }

  async listReview(identity: PollarIdentity) {
    await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('list_review_campaigns');
    if (error) throw this.toException('list_review_campaigns', error);
    return data;
  }

  /**
   * Aprobar es firmar el contrato que guarda las donaciones: la campaña se publica
   * solo cuando el contrato está en la red, así nunca queda activa sin poder recibir.
   */
  async approve(identity: PollarIdentity, campaignId: string) {
    const { userId } = await this.accounts.requireSuperAdmin(identity);
    const { data, error } = await this.db.rpc('prepare_escrow', {
      p_reviewer_id: userId,
      p_campaign_id: campaignId,
      p_network: STELLAR_NETWORK,
      p_asset_issuer: USDC_ISSUER,
      p_cop_per_usdc: COP_PER_USDC,
    });
    if (error) throw this.toException('prepare_escrow', error);
    const plan = escrowPlanSchema.parse(data);

    if (plan.pendingTransactionId) {
      const status = await this.transactions.resolvePending(
        plan.pendingTransactionId,
      );
      if (status === 'confirmed') {
        throw new ConflictException(MESSAGES.ESCROW_EXISTS);
      }
      if (status === 'pending') {
        throw new ConflictException(
          'Ya hay una aprobación en curso. Espera unos minutos y actualiza la página.',
        );
      }
    }
    const unsignedXdr = await this.trustlessWork.deploy({
      ...plan,
      campaignId,
    });
    return this.transactions.record({
      escrowId: plan.escrowId,
      kind: 'deploy',
      signer: plan.signer,
      userId,
      unsignedXdr,
    });
  }

  async submitEvidence(
    identity: PollarIdentity,
    campaignId: string,
    milestoneId: string,
    dto: EvidenceDto,
  ) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('submit_milestone_evidence', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
      p_milestone_id: milestoneId,
      p_message: dto.message,
      p_file_ids: dto.fileIds,
    });
    if (error) throw this.toException('submit_milestone_evidence', error);
  }

  /** Prepara el registro de la huella de la evidencia en el contrato. */
  async prepareEvidenceProof(
    identity: PollarIdentity,
    campaignId: string,
    milestoneId: string,
  ) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { data, error } = await this.db.rpc('get_milestone_evidence_proof', {
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
      p_milestone_id: milestoneId,
    });
    if (error) throw this.toException('get_milestone_evidence_proof', error);
    if (!data) {
      throw new ConflictException('Primero envía la evidencia de este hito.');
    }
    const proof = evidenceProofSchema.parse(data);
    const unsignedXdr = await this.trustlessWork.submitEvidence(
      proof.contractId,
      proof.signer,
      proof.onchainIndex,
      proof.fingerprint,
    );
    return this.transactions.record({
      escrowId: proof.escrowId,
      milestoneId,
      kind: 'submit_evidence',
      signer: proof.signer,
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
