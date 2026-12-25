import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AnalyticsService } from './analytics.service.js';
import { TrackViewDto } from './dto/track-view.dto.js';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('view')
  @HttpCode(HttpStatus.NO_CONTENT)
  async trackView(@Body() dto: TrackViewDto): Promise<void> {
    await this.analyticsService.trackView(dto.chapter);
  }

  @Get('summary')
  @UseGuards(JwtAuthGuard)
  getSummary() {
    return this.analyticsService.getSummary();
  }
}
