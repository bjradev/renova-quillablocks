import {
  Body,
  Controller,
  Get,
  Inject,
  Logger,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AccountsService } from '../accounts/accounts.service.js';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import { toHttpException } from '../database/database-error.js';
import { DATABASE, type DatabaseClient } from '../database/database.module.js';

const redemptionSchema = z.object({ productId: z.string().min(1).max(60) });
const MESSAGES: Record<string, string> = {
  PRODUCT_NOT_FOUND: 'Ese producto ya no está en la tienda.',
  NOT_ENOUGH_POINTS: 'No tienes puntos suficientes para este canje.',
};

@Controller('institution/points')
@UseGuards(AuthGuard)
export class PointsController {
  private readonly logger = new Logger(PointsController.name);

  constructor(
    @Inject(DATABASE) private readonly db: DatabaseClient,
    private readonly accounts: AccountsService,
  ) {}

  @Get()
  async get(@Identity() identity: PollarIdentity) {
    const { institutionId } = await this.accounts.requireInstitution(identity);
    return this.load(institutionId);
  }

  @Post('redemptions')
  async redeem(
    @Identity() identity: PollarIdentity,
    @Body({ schema: redemptionSchema }) dto: z.infer<typeof redemptionSchema>,
  ) {
    const { userId, institutionId } =
      await this.accounts.requireInstitution(identity);
    const { error } = await this.db.rpc('redeem_product', {
      p_user_id: userId,
      p_institution_id: institutionId,
      p_product_id: dto.productId,
    });
    if (error) {
      throw toHttpException(this.logger, 'redeem_product', error, MESSAGES);
    }
    return this.load(institutionId);
  }

  private async load(institutionId: string) {
    const { data, error } = await this.db.rpc('get_institution_points', {
      p_institution_id: institutionId,
    });
    if (error) {
      throw toHttpException(this.logger, 'get_institution_points', error, {});
    }
    return data;
  }
}
