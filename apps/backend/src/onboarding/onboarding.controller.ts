import {
  Body,
  Controller,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, Identity } from '../auth/auth.guard.js';
import type { PollarIdentity } from '../auth/pollar.service.js';
import {
  kycSchema,
  personProfileSchema,
  quizSchema,
  type KycDto,
  type PersonProfileDto,
  type QuizDto,
} from './onboarding.schemas.js';
import { OnboardingService } from './onboarding.service.js';

@Controller('onboarding')
@UseGuards(AuthGuard)
export class OnboardingController {
  constructor(private readonly onboarding: OnboardingService) {}

  @Put('profile')
  saveProfile(
    @Identity() identity: PollarIdentity,
    @Body({ schema: personProfileSchema }) dto: PersonProfileDto,
  ) {
    return this.onboarding.saveProfile(identity, dto);
  }

  @Put('kyc')
  saveKyc(
    @Identity() identity: PollarIdentity,
    @Body({ schema: kycSchema }) dto: KycDto,
  ) {
    return this.onboarding.saveKyc(identity, dto);
  }

  @Post('quiz')
  @HttpCode(200)
  submitQuiz(
    @Identity() identity: PollarIdentity,
    @Body({ schema: quizSchema }) dto: QuizDto,
  ) {
    return this.onboarding.submitQuiz(identity, dto);
  }

  @Put('videos/:videoId')
  completeVideo(
    @Identity() identity: PollarIdentity,
    @Param('videoId') videoId: string,
  ) {
    return this.onboarding.completeVideo(identity, videoId);
  }

  @Post('seal-application')
  submitSealApplication(@Identity() identity: PollarIdentity) {
    return this.onboarding.submitSealApplication(identity);
  }
}
