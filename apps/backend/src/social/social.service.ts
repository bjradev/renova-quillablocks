import {
  HttpException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import sharp from 'sharp';
import { z } from 'zod';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';
import { InstagramService } from './instagram.service.js';
import type { SocialPostDto } from './social.schemas.js';

const FILES = 'campaign-files';
/** Meta descarga las fotos en segundos; una hora cubre los reintentos. */
const IMAGE_LINK_SECONDS = 3600;
const MAX_SIDE = 1440;
/** Instagram solo acepta fotos entre 4:5 vertical y 1.91:1 horizontal. */
const MIN_RATIO = 4 / 5;
const MAX_RATIO = 1.91;

const MESSAGES: Record<string, string> = {
  CAMPAIGN_NOT_FOUND: 'Solo puedes publicar campañas tuyas ya aprobadas.',
  CONSENT_REQUIRED:
    'Confirma que las fotos no muestran niños sin autorización ni datos personales.',
  CAPTION_REQUIRED: 'Escribe el texto de la publicación.',
  POST_IN_PROGRESS: 'Ya se está publicando esta campaña. Espera a que termine.',
  FILES_INVALID: 'Elige de 1 a 10 fotos de la evidencia de esta campaña.',
};

const createdSchema = z.object({
  id: z.uuid(),
  files: z.array(z.object({ id: z.uuid(), path: z.string() })),
});

/** Alto y ancho dentro de lo que acepta Instagram, recortando lo mínimo. */
function frame(width: number, height: number, ratio: number) {
  const target = Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio));
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const w = Math.round(Math.min(width, height * target) * scale);
  return { width: w, height: Math.round(w / target) };
}

/** Lleva la evidencia de una campaña a la cuenta de Instagram, solo si la organización lo pide. */
@Injectable()
export class SocialService {
  private readonly logger = new Logger(SocialService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
    private readonly instagram: InstagramService,
  ) {}

  /** A qué cuenta se va a publicar. Hoy es una sola, de demostración. */
  async getStatus(identity: PollarIdentity) {
    await this.accounts.openSession(identity);
    if (!this.instagram.configured) {
      return { connected: false as const, username: null, demo: true };
    }
    try {
      return {
        connected: true as const,
        username: await this.instagram.getUsername(),
        demo: true,
      };
    } catch (error) {
      return {
        connected: false as const,
        username: null,
        demo: true,
        message:
          error instanceof HttpException
            ? error.message
            : 'No pudimos revisar la cuenta de Instagram.',
      };
    }
  }

  async list(identity: PollarIdentity, campaignId: string) {
    const { institutionId } = await this.accounts.requireInstitution(identity);
    const { data, error } = await this.db.rpc('list_social_posts', {
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
    });
    if (error)
      throw toHttpException(this.logger, 'list_social_posts', error, {});
    return data;
  }

  /**
   * Registra la publicación y responde enseguida. Instagram procesa las fotos por su
   * cuenta; la página consulta el estado hasta que termina.
   */
  async publish(
    identity: PollarIdentity,
    campaignId: string,
    dto: SocialPostDto,
  ) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    if (!this.instagram.configured) {
      throw new ServiceUnavailableException(
        'Instagram no está conectado. Descarga las fotos y copia el texto para publicarlas tú.',
      );
    }
    const { data, error } = await this.db.rpc('create_social_post', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_campaign_id: campaignId,
      p_file_ids: dto.fileIds,
      p_caption: dto.caption,
      p_consent: dto.consent,
    });
    if (error) {
      throw toHttpException(this.logger, 'create_social_post', error, MESSAGES);
    }
    const post = createdSchema.parse(data);
    void this.run(post.id, institutionId, post.files, dto.caption.trim());
    return { id: post.id, status: 'publishing' as const };
  }

  private async run(
    postId: string,
    institutionId: string,
    files: { path: string }[],
    caption: string,
  ) {
    try {
      const urls = await this.prepareImages(postId, institutionId, files);
      const { mediaId, permalink } = await this.instagram.publish(
        urls,
        caption,
      );
      await this.finish(postId, mediaId, permalink, null);
    } catch (error) {
      if (!(error instanceof HttpException)) {
        this.logger.error(`publicación ${postId}: ${String(error)}`);
      }
      await this.finish(
        postId,
        null,
        null,
        error instanceof HttpException
          ? error.message
          : 'No pudimos preparar las fotos. Inténtalo de nuevo.',
      );
    }
  }

  /**
   * Copia cada foto en JPEG con un tamaño que Instagram acepte. Las copias siguen
   * privadas: Meta las descarga con un enlace temporal.
   */
  private async prepareImages(
    postId: string,
    institutionId: string,
    files: { path: string }[],
  ) {
    const storage = this.db.storage.from(FILES);
    let ratio: number | null = null;
    const urls: string[] = [];
    for (const [index, file] of files.entries()) {
      const { data: original, error } = await storage.download(file.path);
      if (error) throw new Error(`descarga ${file.path}: ${error.message}`);
      const image = sharp(Buffer.from(await original.arrayBuffer())).rotate();
      const { width, height, orientation } = await image.metadata();
      // Con la foto girada por su EXIF, el ancho y el alto se invierten.
      const [w, h] =
        orientation && orientation >= 5 ? [height, width] : [width, height];
      // En un carrusel todas quedan con la forma de la primera.
      ratio ??= w / h;
      const size = frame(w, h, ratio);
      const jpeg = await image
        .resize({ ...size, fit: 'cover', position: 'attention' })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 88, mozjpeg: true })
        .toBuffer();
      const path = `${institutionId}/social/${postId}/${index + 1}.jpg`;
      const upload = await storage.upload(path, jpeg, {
        contentType: 'image/jpeg',
        upsert: true,
      });
      if (upload.error)
        throw new Error(`subida ${path}: ${upload.error.message}`);
      const signed = await storage.createSignedUrl(path, IMAGE_LINK_SECONDS);
      if (signed.error)
        throw new Error(`enlace ${path}: ${signed.error.message}`);
      urls.push(signed.data.signedUrl);
    }
    return urls;
  }

  private async finish(
    postId: string,
    mediaId: string | null,
    permalink: string | null,
    reason: string | null,
  ) {
    const { error } = await this.db.rpc('finish_social_post', {
      p_post_id: postId,
      p_media_id: mediaId ?? '',
      p_permalink: permalink ?? '',
      p_error: reason ?? '',
    });
    if (error) this.logger.error(`finish_social_post: ${error.message}`);
  }
}
