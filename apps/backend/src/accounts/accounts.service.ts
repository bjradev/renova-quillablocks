import { randomBytes } from 'node:crypto';
import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { STELLAR_NETWORK, type Env } from '../config/env.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import {
  sessionSchema,
  type RegisterInstitutionDto,
  type Session,
} from './accounts.schemas.js';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class AccountsService {
  private readonly logger = new Logger(AccountsService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Crea la cuenta la primera vez y la actualiza en las siguientes. */
  async openSession(identity: PollarIdentity): Promise<Session> {
    const { error } = await this.db.rpc('sync_user_session', {
      p_pollar_user_id: identity.pollarUserId,
      // Los tipos generados no marcan como opcionales los parámetros que aceptan null.
      p_email: identity.email as string,
      p_display_name: identity.displayName as string,
      p_network: STELLAR_NETWORK,
      p_wallet_address: identity.wallet?.address as string,
      p_wallet_custody: identity.wallet?.custody ?? 'internal',
    });
    if (error?.message === 'WALLET_IN_USE') {
      throw new ConflictException('Esa wallet ya está asociada a otra cuenta.');
    }
    if (error) throw this.unexpected('sync_user_session', error);

    const result = await this.db.rpc('get_user_session', {
      p_pollar_user_id: identity.pollarUserId,
      p_network: STELLAR_NETWORK,
    });
    if (result.error) throw this.unexpected('get_user_session', result.error);

    const session = sessionSchema.parse(result.data);
    if (session.disabled) {
      throw new ForbiddenException('Esta cuenta está desactivada.');
    }
    return {
      ...session,
      kycRequired: this.config.get('KYC_REQUIRED', { infer: true }),
    };
  }

  async registerInstitution(
    identity: PollarIdentity,
    dto: RegisterInstitutionDto,
  ): Promise<Session> {
    const { id } = await this.openSession(identity);
    const slug = slugify(dto.name);
    const register = (candidate: string) =>
      this.db.rpc('register_institution', {
        p_user_id: id,
        p_slug: candidate,
        p_name: dto.name,
        p_contact_email: dto.contactEmail,
        p_phone_country: dto.phoneCountry,
        p_phone_number: dto.phoneNumber,
        p_instagram: dto.instagram as string,
        p_website: dto.website as string,
        p_network: STELLAR_NETWORK,
      });

    let { error } = await register(slug);
    if (error?.code === UNIQUE_VIOLATION) {
      // Dos organizaciones pueden llamarse igual: la segunda recibe un sufijo en su URL.
      ({ error } = await register(`${slug}-${randomBytes(3).toString('hex')}`));
    }
    if (error?.message === 'ALREADY_MEMBER') {
      throw new ConflictException('Tu cuenta ya tiene una organización.');
    }
    if (error) throw this.unexpected('register_institution', error);

    return this.openSession(identity);
  }

  /** La persona y su organización, o un 403 si todavía no registró ninguna. */
  async requireInstitution(identity: PollarIdentity) {
    const { id, institution } = await this.openSession(identity);
    if (!institution) {
      throw new ForbiddenException('Primero registra tu organización.');
    }
    return { userId: id, institutionId: institution.id };
  }

  async requireSuperAdmin(identity: PollarIdentity) {
    const { id, isSuperAdmin } = await this.openSession(identity);
    if (!isSuperAdmin) {
      throw new ForbiddenException(
        'Solo el equipo de Renova puede hacer esto.',
      );
    }
    return { userId: id };
  }

  private unexpected(
    operation: string,
    error: { code: string; message: string },
  ) {
    this.logger.error(`${operation}: ${error.code} ${error.message}`);
    return new InternalServerErrorException(
      'No pudimos guardar los cambios. Inténtalo de nuevo.',
    );
  }
}

export function slugify(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');
  return slug || 'organizacion';
}
