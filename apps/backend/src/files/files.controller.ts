import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Redirect,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { FilesService, type UploadedFileData } from './files.service.js';

/** El mismo límite de cada bucket. */
const upload = (fileSize: number) =>
  FileInterceptor('file', { limits: { fileSize, files: 1 } });

@Controller('files')
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Post('documents')
  @UseGuards(AuthGuard)
  @UseInterceptors(upload(50 * 1024 * 1024))
  uploadDocument(
    @Identity() identity: PollarIdentity,
    @UploadedFile() file?: UploadedFileData,
  ) {
    return this.files.uploadDocument(identity, file);
  }

  @Post('covers')
  @UseGuards(AuthGuard)
  @UseInterceptors(upload(8 * 1024 * 1024))
  uploadCover(
    @Identity() identity: PollarIdentity,
    @UploadedFile() file?: UploadedFileData,
  ) {
    return this.files.uploadCover(identity, file);
  }

  @Get(':id/link')
  @UseGuards(AuthGuard)
  getLink(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.files.getPrivateLink(identity, id);
  }

  @Get(':id/preview')
  @UseGuards(AuthGuard)
  getPreview(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.files.getPrivatePreview(identity, id);
  }

  @Get('evidence/:id')
  @Redirect()
  async getEvidence(@Param('id', ParseUUIDPipe) id: string) {
    return { url: await this.files.getPublicEvidenceLink(id) };
  }
}
