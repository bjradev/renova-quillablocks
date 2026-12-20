import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import type { Env } from '../config/env.js';

const TIMEOUT_MS = 20_000;
const POLL_MS = 3_000;
/** Una imagen suele estar lista en segundos. Meta da hasta cinco minutos. */
const POLL_LIMIT_MS = 5 * 60_000;

const idSchema = z.object({ id: z.string().min(1) });
const statusSchema = z.object({ status_code: z.string() });
const errorSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.number().optional(),
    error_subcode: z.number().optional(),
  }),
});

/** Los errores de Meta llegan en inglés y con códigos. */
function explain(code?: number, subcode?: number): string {
  if (code === 190) {
    return 'El acceso a Instagram venció. Genera un token nuevo en Meta.';
  }
  if (code === 10 || code === 200 || code === 3) {
    return 'La cuenta de Instagram no tiene permiso para publicar desde Renova.';
  }
  if (subcode === 2207026 || code === 9004 || subcode === 2207052) {
    return 'Instagram no pudo descargar la foto. Inténtalo de nuevo en un momento.';
  }
  if (code === 36003 || subcode === 2207009) {
    return 'Instagram no acepta el tamaño de una de las fotos.';
  }
  if (code === 4 || code === 9 || subcode === 2207042) {
    return 'La cuenta llegó al límite de publicaciones del día.';
  }
  return 'Instagram no aceptó la publicación. Usa el plan B: descarga las fotos y copia el texto.';
}

/**
 * Publica en Instagram por la API de contenido. Meta descarga cada imagen de la URL
 * que le damos, así que debe ser JPEG y estar en internet, no en localhost.
 */
@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);
  private cachedUsername: { value: string; at: number } | null = null;

  constructor(private readonly config: ConfigService<Env, true>) {}

  get configured() {
    return Boolean(this.token && this.accountId);
  }

  private get token() {
    return this.config.get('IG_TOKEN', { infer: true });
  }

  private get accountId() {
    return this.config.get('IG_ID', { infer: true });
  }

  /** Un token de inicio de sesión de Instagram empieza por IG; uno de Facebook, no. */
  private get baseUrl() {
    const host = this.token?.startsWith('IG')
      ? 'https://graph.instagram.com'
      : 'https://graph.facebook.com';
    return `${host}/${this.config.get('IG_API_VERSION', { infer: true })}`;
  }

  /** El nombre de la cuenta, para mostrar a dónde se va a publicar. */
  async getUsername(): Promise<string> {
    if (this.cachedUsername && Date.now() - this.cachedUsername.at < 60_000) {
      return this.cachedUsername.value;
    }
    const data = await this.call('GET', `/${this.accountId}?fields=username`);
    const { username } = z.object({ username: z.string() }).parse(data);
    this.cachedUsername = { value: username, at: Date.now() };
    return username;
  }

  /** Una foto, o un carrusel de 2 a 10. Devuelve el enlace de la publicación. */
  async publish(imageUrls: string[], caption: string) {
    const containerId =
      imageUrls.length === 1
        ? await this.createContainer({ image_url: imageUrls[0], caption })
        : await this.createCarousel(imageUrls, caption);
    await this.waitUntilReady(containerId);
    const { id: mediaId } = idSchema.parse(
      await this.call('POST', `/${this.accountId}/media_publish`, {
        creation_id: containerId,
      }),
    );
    const permalink = await this.call('GET', `/${mediaId}?fields=permalink`)
      .then((data) => z.object({ permalink: z.url() }).parse(data).permalink)
      .catch(() => null);
    return { mediaId, permalink };
  }

  private async createCarousel(imageUrls: string[], caption: string) {
    const children: string[] = [];
    for (const image_url of imageUrls) {
      children.push(
        await this.createContainer({ image_url, is_carousel_item: true }),
      );
    }
    // Cada foto se procesa aparte antes de armar el carrusel.
    for (const child of children) await this.waitUntilReady(child);
    return this.createContainer({
      media_type: 'CAROUSEL',
      children: children.join(','),
      caption,
    });
  }

  private async createContainer(body: Record<string, unknown>) {
    const data = await this.call('POST', `/${this.accountId}/media`, body);
    return idSchema.parse(data).id;
  }

  private async waitUntilReady(containerId: string) {
    const deadline = Date.now() + POLL_LIMIT_MS;
    while (Date.now() < deadline) {
      const { status_code } = statusSchema.parse(
        await this.call('GET', `/${containerId}?fields=status_code`),
      );
      if (status_code === 'FINISHED' || status_code === 'PUBLISHED') return;
      if (status_code === 'ERROR' || status_code === 'EXPIRED') {
        this.logger.error(`container ${containerId}: ${status_code}`);
        throw new BadGatewayException(explain(undefined, 2207026));
      }
      await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    }
    throw new BadGatewayException(
      'Instagram está tardando demasiado. Revisa tu cuenta antes de volver a intentarlo.',
    );
  }

  private async call(
    method: 'GET' | 'POST',
    path: string,
    body?: Record<string, unknown>,
  ): Promise<unknown> {
    if (!this.configured) {
      throw new ServiceUnavailableException(
        'Instagram no está conectado en este servidor.',
      );
    }
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          // El token va en la cabecera, nunca en la URL: así no queda en los registros.
          Authorization: `Bearer ${this.token}`,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      this.logger.error(`${method} ${path.split('?')[0]}: ${String(error)}`);
      throw new BadGatewayException(
        'Instagram no respondió. Inténtalo de nuevo.',
      );
    }
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = errorSchema.safeParse(data);
      const { message, code, error_subcode } = parsed.success
        ? parsed.data.error
        : { message: `HTTP ${response.status}`, code: undefined };
      this.logger.error(
        `${method} ${path.split('?')[0]}: ${code ?? '-'}/${error_subcode ?? '-'} ${message}`,
      );
      throw new BadGatewayException(explain(code, error_subcode));
    }
    return data;
  }
}
