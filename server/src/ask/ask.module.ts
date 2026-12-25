import { Module } from '@nestjs/common';
import { AskController } from './ask.controller.js';
import { AskService } from './ask.service.js';
import { AskRateLimitGuard } from './ask-rate-limit.guard.js';

@Module({
  controllers: [AskController],
  providers: [AskService, AskRateLimitGuard],
})
export class AskModule {}
