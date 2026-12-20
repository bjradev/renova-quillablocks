import {
  Body,
  Controller,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { TransactionsService } from './transactions.service.js';

const confirmSchema = z.object({
  hash: z
    .string()
    .regex(/^[0-9a-f]{64}$/i)
    .transform((hash) => hash.toLowerCase())
    .optional(),
});

@Controller('transactions')
@UseGuards(AuthGuard)
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Post(':id/confirm')
  @HttpCode(200)
  confirm(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body({ schema: confirmSchema }) dto: z.infer<typeof confirmSchema>,
  ) {
    return this.transactions.confirm(identity, id, dto.hash);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(
    @Identity() identity: PollarIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.transactions.cancel(identity, id);
  }
}
