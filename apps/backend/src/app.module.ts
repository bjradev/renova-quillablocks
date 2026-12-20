import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AccountsController } from './accounts/accounts.controller.js';
import { AccountsService } from './accounts/accounts.service.js';
import { AdminController } from './admin/admin.controller.js';
import { AdminService } from './admin/admin.service.js';
import { AuthGuard } from './auth/auth.guard.js';
import { PollarService } from './auth/pollar.service.js';
import { envSchema } from './config/env.js';
import { CampaignsController } from './campaigns/campaigns.controller.js';
import { CampaignsService } from './campaigns/campaigns.service.js';
import { DatabaseModule } from './database/database.module.js';
import { DonationsController } from './donations/donations.controller.js';
import { DonationsService } from './donations/donations.service.js';
import { FilesController } from './files/files.controller.js';
import { FilesService } from './files/files.service.js';
import { LocationsController } from './locations/locations.controller.js';
import { OnboardingController } from './onboarding/onboarding.controller.js';
import { OnboardingService } from './onboarding/onboarding.service.js';
import { PointsController } from './points/points.controller.js';
import { InstagramService } from './social/instagram.service.js';
import { SocialController } from './social/social.controller.js';
import { SocialService } from './social/social.service.js';
import { StellarService } from './stellar/stellar.service.js';
import { TransactionsController } from './stellar/transactions.controller.js';
import { TransactionsService } from './stellar/transactions.service.js';
import { TrustlessWorkService } from './stellar/trustless-work.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    DatabaseModule,
  ],
  controllers: [
    AccountsController,
    AdminController,
    CampaignsController,
    DonationsController,
    FilesController,
    LocationsController,
    OnboardingController,
    PointsController,
    SocialController,
    TransactionsController,
  ],
  providers: [
    AccountsService,
    AdminService,
    AuthGuard,
    CampaignsService,
    DonationsService,
    FilesService,
    OnboardingService,
    PollarService,
    InstagramService,
    SocialService,
    StellarService,
    TransactionsService,
    TrustlessWorkService,
  ],
})
export class AppModule {}
