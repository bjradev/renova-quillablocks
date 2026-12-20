import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { CampaignsService } from '../campaigns/campaigns.service.js';
import {
  donationSchema,
  type DonationDto,
} from '../donations/donations.schemas.js';
import { DonationsService } from '../donations/donations.service.js';
import {
  campaignReviewSchema,
  evidenceChangesSchema,
  sealReviewSchema,
  sealStateSchema,
  suspensionSchema,
  visibilitySchema,
  type CampaignReviewDto,
  type EvidenceChangesDto,
  type SealReviewDto,
  type SealStateDto,
  type SuspensionDto,
  type VisibilityDto,
} from './admin.schemas.js';
import { AdminService } from './admin.service.js';

@Controller('admin')
@UseGuards(AuthGuard)
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly campaigns: CampaignsService,
    private readonly donations: DonationsService,
  ) {}

  @Get('overview')
  getOverview(@Identity() identity: PollarIdentity) {
    return this.admin.getOverview(identity);
  }

  @Get('institutions/:id')
  getInstitution(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.admin.getInstitution(identity, id);
  }

  @Put('institutions/:id/seal')
  @HttpCode(204)
  setSeal(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: sealStateSchema }) dto: SealStateDto,
  ) {
    return this.admin.setSeal(identity, id, dto);
  }

  @Put('institutions/:id/suspension')
  @HttpCode(204)
  setSuspension(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: suspensionSchema }) dto: SuspensionDto,
  ) {
    return this.admin.setSuspension(identity, id, dto);
  }

  @Get('seals')
  listSeals(@Identity() identity: PollarIdentity) {
    return this.admin.listSeals(identity);
  }

  @Get('seals/:id/history')
  getSealHistory(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(8), ParseIntPipe) pageSize: number,
  ) {
    return this.admin.getSealHistory(identity, id, page, pageSize);
  }

  @Post('seals/:id/review')
  @HttpCode(204)
  reviewSeal(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: sealReviewSchema }) dto: SealReviewDto,
  ) {
    return this.admin.reviewSeal(identity, id, dto);
  }

  @Get('campaigns')
  listCampaigns(@Identity() identity: PollarIdentity) {
    return this.campaigns.listReview(identity);
  }

  @Post('campaigns/:id/approve')
  approveCampaign(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.campaigns.approve(identity, id);
  }

  /** Una donación que se muestra a nombre de Renova. La firma quien la hace. */
  @Post('campaigns/:id/donations')
  donateAsRenova(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: donationSchema }) dto: DonationDto,
  ) {
    return this.donations.prepareAsRenova(identity, id, dto.amountCop);
  }

  @Post('campaigns/:id/review')
  @HttpCode(204)
  reviewCampaign(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: campaignReviewSchema }) dto: CampaignReviewDto,
  ) {
    return this.admin.reviewCampaign(identity, id, dto);
  }

  @Get('evidence')
  listEvidence(@Identity() identity: PollarIdentity) {
    return this.admin.listEvidence(identity);
  }

  @Put('evidence/files/:fileId/visibility')
  @HttpCode(204)
  setVisibility(
    @Identity() identity: PollarIdentity,
    @Param('fileId', ParseUUIDPipe) fileId: string,
    @Body({ schema: visibilitySchema }) dto: VisibilityDto,
  ) {
    return this.admin.setEvidenceVisibility(identity, fileId, dto.isPublic);
  }

  @Post('evidence/:id/changes')
  @HttpCode(204)
  requestChanges(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: evidenceChangesSchema }) dto: EvidenceChangesDto,
  ) {
    return this.admin.requestEvidenceChanges(identity, id, dto.notes);
  }

  @Post('evidence/:id/payment')
  preparePayment(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.admin.preparePayment(identity, id);
  }
}
