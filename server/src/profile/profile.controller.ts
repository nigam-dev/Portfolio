import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/strategies/jwt.strategy.js';
import { AuditService } from '../audit/audit.service.js';
import { ProfileService } from './profile.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Controller('profile')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  get() {
    return this.profileService.get();
  }

  @UseGuards(JwtAuthGuard)
  @Put()
  async update(@Body() dto: UpdateProfileDto, @CurrentUser() user: JwtPayload) {
    const profile = await this.profileService.update(dto);
    await this.auditService.record({
      action: 'update',
      entity: 'Profile',
      entityId: profile._id.toString(),
      summary: 'Updated profile',
      actor: user.email,
    });
    return profile;
  }
}
