import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import {
  campaignDraftSchema,
  evidenceSchema,
  reviewResponseSchema,
  type CampaignDraftDto,
  type EvidenceDto,
  type ReviewResponseDto,
} from './campaigns.schemas.js';
import { CampaignsService } from './campaigns.service.js';

@Controller()
export class CampaignsController {
  constructor(private readonly campaigns: CampaignsService) {}

  @Get('campaigns')
  listPublic() {
    return this.campaigns.listPublic();
  }

  @Get('stats')
  getStats() {
    return this.campaigns.getStats();
  }

  @Get('institution/campaigns')
  @UseGuards(AuthGuard)
  listMine(@Identity() identity: PollarIdentity) {
    return this.campaigns.listMine(identity);
  }

  @Post('institution/campaigns')
  @UseGuards(AuthGuard)
  createDraft(
    @Identity() identity: PollarIdentity,
    @Body({ schema: campaignDraftSchema }) dto: CampaignDraftDto,
  ) {
    return this.campaigns.saveDraft(identity, dto);
  }

  @Put('institution/campaigns/:id')
  @UseGuards(AuthGuard)
  updateDraft(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: campaignDraftSchema }) dto: CampaignDraftDto,
  ) {
    return this.campaigns.saveDraft(identity, dto, id);
  }

  @Delete('institution/campaigns/:id')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  deleteDraft(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaigns.deleteDraft(identity, id);
  }

  @Post('institution/campaigns/:id/submit')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  submit(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaigns.submit(identity, id);
  }

  @Post('institution/campaigns/:id/review-responses')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  respondReview(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: reviewResponseSchema }) dto: ReviewResponseDto,
  ) {
    return this.campaigns.respondReview(identity, id, dto);
  }

  @Post('institution/campaigns/:id/finish')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  finish(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaigns.finish(identity, id);
  }

  @Get('admin/campaigns')
  @UseGuards(AuthGuard)
  listReview(@Identity() identity: PollarIdentity) {
    return this.campaigns.listReview(identity);
  }

  @Post('admin/campaigns/:id/approve')
  @UseGuards(AuthGuard)
  approve(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaigns.approve(identity, id);
  }

  @Post('institution/campaigns/:id/milestones/:milestoneId/evidence')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  submitEvidence(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('milestoneId', ParseUUIDPipe) milestoneId: string,
    @Body({ schema: evidenceSchema }) dto: EvidenceDto,
  ) {
    return this.campaigns.submitEvidence(identity, id, milestoneId, dto);
  }

  @Post('institution/campaigns/:id/milestones/:milestoneId/evidence-proof')
  @UseGuards(AuthGuard)
  prepareEvidenceProof(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('milestoneId', ParseUUIDPipe) milestoneId: string,
  ) {
    return this.campaigns.prepareEvidenceProof(identity, id, milestoneId);
  }
}
