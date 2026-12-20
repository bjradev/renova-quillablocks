import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { socialPostSchema, type SocialPostDto } from './social.schemas.js';
import { SocialService } from './social.service.js';

@Controller()
@UseGuards(AuthGuard)
export class SocialController {
  constructor(private readonly social: SocialService) {}

  @Get('social/instagram/health')
  getStatus(@Identity() identity: PollarIdentity) {
    return this.social.getStatus(identity);
  }

  @Get('institution/campaigns/:id/social-posts')
  list(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.social.list(identity, id);
  }

  @Post('institution/campaigns/:id/social-posts')
  publish(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: socialPostSchema }) dto: SocialPostDto,
  ) {
    return this.social.publish(identity, id, dto);
  }
}
