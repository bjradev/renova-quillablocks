import { createHash } from 'node:crypto';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../config/env.js';

const VERIFY_URL = 'https://server.api.pollar.xyz/v3/tokens/verify';
/** Las claves de testnet tienen un límite diario: no se valida el mismo token en cada petición. */
const CACHE_MS = 5 * 60_000;
const MAX_CACHED = 1_000;

const STELLAR_ADDRESS = /^[GC][A-Z2-7]{55}$/;

// Pollar documenta los campos principales, pero no el interior de `wallet` ni `profile`.
// Se aceptan los nombres que usan su SDK y su API, y se ignora lo desconocido.
const optionalText = z.string().nullish().catch(null);
const walletSchema = z
  .object({
    address: optionalText,
    publicKey: optionalText,
    public_key: optionalText,
    type: optionalText,
    custody: optionalText,
  })
  .nullish()
  .catch(null);
const profileSchema = z
  .object({
    mail: optionalText,
    email: optionalText,
    first_name: optionalText,
    last_name: optionalText,
  })
  .nullish()
  .catch(null);
const responseSchema = z.object({
  content: z.object({
    userId: z.string().min(1),
    expiresAt: z.union([z.number(), z.string()]).nullish().catch(null),
    wallet: walletSchema,
    profile: profileSchema,
  }),
});

export interface PollarIdentity {
  pollarUserId: string;
  email: string | null;
  displayName: string | null;
  wallet: {
    address: string;
    custody: 'internal' | 'smart' | 'external';
  } | null;
}

@Injectable()
export class PollarService {
  private readonly logger = new Logger(PollarService.name);
  private readonly cache = new Map<
    string,
    { identity: PollarIdentity; until: number }
  >();

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** Pregunta a Pollar de quién es el token. Nunca se confía en lo que diga el navegador. */
  async verify(token: string): Promise<PollarIdentity> {
    const key = createHash('sha256').update(token).digest('hex');
    const cached = this.cache.get(key);
    if (cached && cached.until > Date.now()) return cached.identity;
    this.cache.delete(key);

    const { identity, expiresAt } = await this.request(token);
    // Sin wallet todavía: se vuelve a consultar hasta que Pollar termine de crearla.
    if (identity.wallet) {
      if (this.cache.size >= MAX_CACHED) this.cache.clear();
      this.cache.set(key, {
        identity,
        until: Math.min(Date.now() + CACHE_MS, expiresAt ?? Infinity),
      });
    }
    return identity;
  }

  private async request(token: string) {
    let response: Response;
    try {
      response = await fetch(VERIFY_URL, {
        method: 'POST',
        headers: {
          'x-pollar-api-key': this.config.get('POLLAR_SECRET_KEY', {
            infer: true,
          }),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      this.logger.error('No se pudo conectar con Pollar');
      throw new ServiceUnavailableException(
        'No pudimos validar tu sesión. Inténtalo de nuevo.',
      );
    }

    const body: unknown = await response.json().catch(() => null);
    const code = z.object({ code: z.string() }).safeParse(body).data?.code;

    if (response.status === 401 || code === 'SDK_TOKEN_WRONG_APPLICATION') {
      throw new UnauthorizedException(
        'Tu sesión venció. Inicia sesión de nuevo.',
      );
    }
    const parsed = responseSchema.safeParse(body);
    if (!response.ok || !parsed.success) {
      this.logger.error(
        `Pollar respondió ${response.status} ${code ?? 'sin código'}`,
      );
      throw new ServiceUnavailableException(
        'No pudimos validar tu sesión. Inténtalo de nuevo.',
      );
    }

    const { userId, wallet, profile, expiresAt } = parsed.data.content;
    const address =
      wallet?.address ?? wallet?.publicKey ?? wallet?.public_key ?? null;
    if (wallet && !(address && STELLAR_ADDRESS.test(address))) {
      this.logger.warn('Pollar no devolvió una dirección de Stellar todavía');
    }
    const name = [profile?.first_name, profile?.last_name]
      .filter(Boolean)
      .join(' ')
      .trim();

    const identity: PollarIdentity = {
      pollarUserId: userId,
      email: (profile?.mail || profile?.email || null)?.toLowerCase() ?? null,
      displayName: name || null,
      wallet:
        address && STELLAR_ADDRESS.test(address)
          ? {
              address,
              custody: toCustody(address, wallet?.custody ?? wallet?.type),
            }
          : null,
    };
    return { identity, expiresAt: toMillis(expiresAt) };
  }
}

function toCustody(address: string, value: string | null | undefined) {
  if (address.startsWith('C')) return 'smart';
  return value?.toLowerCase() === 'external' ? 'external' : 'internal';
}

function toMillis(value: number | string | null | undefined): number | null {
  if (value == null) return null;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return value < 1e12 ? value * 1000 : value;
}
