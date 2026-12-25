import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/strategies/jwt.strategy.js';
import { AuditService } from '../audit/audit.service.js';
import { ExperienceService } from './experience.service.js';
import { CreateExperienceDto, UpdateExperienceDto } from './dto/experience.dto.js';

@Controller('experience')
export class ExperienceController {
  constructor(
    private readonly experienceService: ExperienceService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  findAll() {
    return this.experienceService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateExperienceDto, @CurrentUser() user: JwtPayload) {
    const entry = await this.experienceService.create(dto);
    await this.auditService.record({
      action: 'create',
      entity: 'Experience',
      entityId: entry._id.toString(),
      summary: `Added experience "${entry.role} @ ${entry.organization}"`,
      actor: user.email,
    });
    return entry;
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateExperienceDto, @CurrentUser() user: JwtPayload) {
    const entry = await this.experienceService.update(id, dto);
    await this.auditService.record({
      action: 'update',
      entity: 'Experience',
      entityId: id,
      summary: `Updated experience "${entry.role} @ ${entry.organization}"`,
      actor: user.email,
    });
    return entry;
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    const entry = await this.experienceService.remove(id);
    await this.auditService.record({
      action: 'delete',
      entity: 'Experience',
      entityId: id,
      summary: `Deleted experience "${entry.role} @ ${entry.organization}"`,
      actor: user.email,
    });
    return { success: true };
  }
}
