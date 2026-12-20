import { createHash, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { AccountsService } from '../accounts/accounts.service.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';

const FILES = 'campaign-files';
const COVERS = 'campaign-images';
const LINK_SECONDS = 60;
/** El visor reproduce el archivo; un minuto no alcanza para un video. */
const PREVIEW_SECONDS = 3600;

/** Tipos aceptados, con la extensión que se guarda. */
const DOCUMENT_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'text/csv': 'csv',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'docx',
};

export interface UploadedFileData {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
  ) {}

  /** Soporte o evidencia: queda privado y con su huella sha256. */
  async uploadDocument(identity: PollarIdentity, file?: UploadedFileData) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const extension = this.check(file, DOCUMENT_TYPES);
    const path = `${institutionId}/${randomUUID()}.${extension}`;
    await this.store(FILES, path, file!);

    // Los navegadores mandan el nombre en UTF-8, pero multer lo lee como latin1.
    const name = Buffer.from(file!.originalname, 'latin1')
      .toString('utf8')
      .slice(0, 200);
    const { data, error } = await this.db
      .from('files')
      .insert({
        bucket: FILES,
        path,
        name,
        mime_type: file!.mimetype,
        size_bytes: file!.size,
        sha256: createHash('sha256').update(file!.buffer).digest('hex'),
        uploaded_by: userId,
      })
      .select('id, name, size_bytes')
      .single();
    if (error) throw this.unexpected('files', error.message);
    return { id: data.id, name: data.name, size: data.size_bytes };
  }

  /** Portada de la campaña: es pública. */
  async uploadCover(identity: PollarIdentity, file?: UploadedFileData) {
    const { institutionId } = await this.accounts.requireInstitution(identity);
    const extension = this.check(file, {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    });
    const path = `${institutionId}/${randomUUID()}.${extension}`;
    await this.store(COVERS, path, file!);
    return {
      url: this.db.storage.from(COVERS).getPublicUrl(path).data.publicUrl,
    };
  }

  /** Enlace temporal: la organización abre los suyos y Renova, los que revisa. */
  async getPrivateLink(identity: PollarIdentity, id: string) {
    const file = await this.findPrivateFile(identity, id);
    return { url: await this.sign(file.path, file.name) };
  }

  /** Enlace para ver el archivo en el navegador, sin forzar la descarga. */
  async getPrivatePreview(identity: PollarIdentity, id: string) {
    const file = await this.findPrivateFile(identity, id);
    return {
      url: await this.sign(file.path, undefined, PREVIEW_SECONDS),
      mimeType: file.mime_type,
      name: file.name,
    };
  }

  /** Enlace a una evidencia que Renova ya marcó como pública. */
  async getPublicEvidenceLink(id: string) {
    const { data, error } = await this.db
      .from('submission_files')
      .select('files!inner(path)')
      .eq('file_id', id)
      .eq('is_public', true)
      .maybeSingle();
    if (error) throw this.unexpected('submission_files', error.message);
    if (!data) throw new NotFoundException('Esa evidencia no es pública.');
    return this.sign(data.files.path, undefined, PREVIEW_SECONDS);
  }

  private check(
    file: UploadedFileData | undefined,
    types: Record<string, string>,
  ) {
    if (!file || file.size === 0) {
      throw new BadRequestException('Elige un archivo.');
    }
    const extension = types[file.mimetype];
    if (!extension) {
      throw new BadRequestException('Ese tipo de archivo no está permitido.');
    }
    return extension;
  }

  private async store(bucket: string, path: string, file: UploadedFileData) {
    const { error } = await this.db.storage
      .from(bucket)
      .upload(path, file.buffer, { contentType: file.mimetype });
    if (error) throw this.unexpected('storage', error.message);
  }

  private async findPrivateFile(identity: PollarIdentity, id: string) {
    const { isSuperAdmin, institution } =
      await this.accounts.openSession(identity);
    if (!isSuperAdmin && !institution) {
      throw new NotFoundException('Ese archivo no existe.');
    }
    let query = this.db
      .from('files')
      .select('path, name, mime_type')
      .eq('id', id)
      .eq('bucket', FILES);
    if (!isSuperAdmin) query = query.like('path', `${institution!.id}/%`);
    const { data, error } = await query.maybeSingle();
    if (error) throw this.unexpected('files', error.message);
    if (!data) throw new NotFoundException('Ese archivo no existe.');
    return data;
  }

  private async sign(path: string, download?: string, seconds = LINK_SECONDS) {
    const { data, error } = await this.db.storage
      .from(FILES)
      .createSignedUrl(path, seconds, download ? { download } : undefined);
    if (error) throw this.unexpected('storage', error.message);
    return data.signedUrl;
  }

  private unexpected(operation: string, message: string) {
    this.logger.error(`${operation}: ${message}`);
    return new InternalServerErrorException(
      'No pudimos guardar el archivo. Inténtalo de nuevo.',
    );
  }
}
