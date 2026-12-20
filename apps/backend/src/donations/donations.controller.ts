import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { DonationsService } from './donations.service.js';

const donationSchema = z.object({
  amountCop: z
    .number('Escribe un monto válido')
    .int('El monto va en pesos, sin decimales')
    .min(1000, 'El aporte mínimo es de $1.000')
    .max(100_000_000_000),
});

@Controller()
@UseGuards(AuthGuard)
export class DonationsController {
  constructor(private readonly donations: DonationsService) {}

  @Post('campaigns/:id/donations')
  prepare(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: donationSchema }) dto: z.infer<typeof donationSchema>,
  ) {
    return this.donations.prepare(identity, id, dto.amountCop);
  }

  @Get('donations')
  listMine(@Identity() identity: PollarIdentity) {
    return this.donations.listMine(identity);
  }
}
