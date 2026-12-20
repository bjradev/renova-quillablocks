import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AccountsController } from './accounts/accounts.controller.js';
import { AccountsService } from './accounts/accounts.service.js';
import { AuthGuard } from './auth/auth.guard.js';
import { PollarService } from './auth/pollar.service.js';
import { envSchema } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    DatabaseModule,
  ],
  controllers: [AccountsController],
  providers: [AccountsService, AuthGuard, PollarService],
})
export class AppModule {}
