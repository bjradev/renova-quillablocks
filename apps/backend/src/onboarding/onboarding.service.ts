import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import type { Env } from '../config/env.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import {
  quizResultSchema,
  type KycDto,
  type PersonProfileDto,
  type QuizDto,
} from './onboarding.schemas.js';

const FOREIGN_KEY_VIOLATION = '23503';

/** Errores de negocio que devuelven las funciones de la base de datos. */
const CONFLICTS: Record<string, string> = {
  PROFILE_LOCKED:
    'No puedes cambiar estos datos mientras Renova revisa tu solicitud.',
  ALREADY_SUBMITTED: 'Tu organización ya envió la solicitud.',
  FINANCE_PENDING: 'Primero aprueba la evaluación de fondos.',
  TRAINING_PENDING: 'Primero completa todos los videos de fortalecimiento.',
  PROFILE_PENDING: 'Primero completa los datos del responsable.',
  KYC_PENDING: 'Primero verifica la identidad del responsable.',
  NOT_OWNER:
    'Solo el responsable de la organización puede enviar la solicitud.',
};

@Injectable()
export class OnboardingService {
  private readonly logger = new Logger(OnboardingService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async saveProfile(identity: PollarIdentity, dto: PersonProfileDto) {
    const { id } = await this.accounts.openSession(identity);
    const { error } = await this.db.rpc('save_person_profile', {
      p_user_id: id,
      p_first_name: dto.firstName,
      p_last_name: dto.lastName,
      p_document_type: dto.documentType,
      p_document_number: dto.documentNumber,
      p_address: dto.address,
      p_municipality_code: dto.municipalityCode,
    });
    if (error) throw this.toException('save_person_profile', error);
    return this.accounts.openSession(identity);
  }

  /**
   * Pollar solo entrega el estado del KYC a la sesión de la persona, no a un backend.
   * Por eso es un dato informativo: quien otorga el sello es el equipo de Renova.
   */
  async saveKyc(identity: PollarIdentity, dto: KycDto) {
    const session = await this.accounts.openSession(identity);
    if (!session.profile)
      throw new ConflictException(CONFLICTS.PROFILE_PENDING);
    const { error } = await this.db
      .from('person_profiles')
      .update({
        kyc_status: dto.status,
        kyc_provider_id: dto.providerId ?? null,
        kyc_expires_at: dto.expiresAt ?? null,
        kyc_updated_at: new Date().toISOString(),
      })
      .eq('user_id', session.id);
    if (error) throw this.toException('person_profiles', error);
    return this.accounts.openSession(identity);
  }

  async submitQuiz(identity: PollarIdentity, dto: QuizDto) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { data, error } = await this.db.rpc('submit_quiz', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_quiz_id: dto.quizId,
      p_answers: dto.answers,
    });
    if (error) throw this.toException('submit_quiz', error);
    return {
      ...quizResultSchema.parse(data),
      session: await this.accounts.openSession(identity),
    };
  }

  async completeVideo(identity: PollarIdentity, videoId: string) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.from('training_video_progress').upsert(
      {
        institution_id: institutionId,
        video_id: videoId,
        watched_by: userId,
      },
      { onConflict: 'institution_id,video_id', ignoreDuplicates: true },
    );
    if (error?.code === FOREIGN_KEY_VIOLATION) {
      throw new NotFoundException('Ese video no existe.');
    }
    if (error) throw this.toException('training_video_progress', error);
    return this.accounts.openSession(identity);
  }

  async submitSealApplication(identity: PollarIdentity) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('submit_seal_application', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_require_kyc: this.config.get('KYC_REQUIRED', { infer: true }),
    });
    if (error) throw this.toException('submit_seal_application', error);
    return this.accounts.openSession(identity);
  }

  private toException(
    operation: string,
    error: { code: string; message: string },
  ) {
    return toHttpException(this.logger, operation, error, CONFLICTS);
  }
}
