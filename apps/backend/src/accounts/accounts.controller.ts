import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import {
  registerInstitutionSchema,
  type RegisterInstitutionDto,
} from './accounts.schemas.js';
import { AccountsService } from './accounts.service.js';

@Controller()
@UseGuards(AuthGuard)
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}

  @Post('auth/session')
  @HttpCode(200)
  openSession(@Identity() identity: PollarIdentity) {
    return this.accounts.openSession(identity);
  }

  @Post('institutions')
  registerInstitution(
    @Identity() identity: PollarIdentity,
    @Body({ schema: registerInstitutionSchema }) dto: RegisterInstitutionDto,
  ) {
    return this.accounts.registerInstitution(identity, dto);
  }
}
