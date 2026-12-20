import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import {
  certificateSchema,
  donationSchema,
  type CertificateDto,
  type DonationDto,
} from './donations.schemas.js';
import { DonationsService } from './donations.service.js';

@Controller()
@UseGuards(AuthGuard)
export class DonationsController {
  constructor(private readonly donations: DonationsService) {}

  @Post('campaigns/:id/donations')
  prepare(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: donationSchema }) dto: DonationDto,
  ) {
    return this.donations.prepare(identity, id, dto.amountCop);
  }

  @Post('donations/:id/certificate')
  @HttpCode(204)
  issueCertificate(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: certificateSchema }) dto: CertificateDto,
  ) {
    return this.donations.issueCertificate(identity, id, dto);
  }

  @Get('donations')
  listMine(@Identity() identity: PollarIdentity) {
    return this.donations.listMine(identity);
  }
}
