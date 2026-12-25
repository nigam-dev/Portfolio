import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/strategies/jwt.strategy.js';
import { AuditService } from '../audit/audit.service.js';
import { SkillsService } from './skills.service.js';
import { CreateSkillDto, UpdateSkillDto } from './dto/skill.dto.js';

@Controller('skills')
export class SkillsController {
  constructor(
    private readonly skillsService: SkillsService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  findAll() {
    return this.skillsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateSkillDto, @CurrentUser() user: JwtPayload) {
    const skill = await this.skillsService.create(dto);
    await this.auditService.record({
      action: 'create',
      entity: 'Skill',
      entityId: skill._id.toString(),
      summary: `Added skill "${skill.name}"`,
      actor: user.email,
    });
    return skill;
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateSkillDto, @CurrentUser() user: JwtPayload) {
    const skill = await this.skillsService.update(id, dto);
    await this.auditService.record({
      action: 'update',
      entity: 'Skill',
      entityId: id,
      summary: `Updated skill "${skill.name}"`,
      actor: user.email,
    });
    return skill;
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    const skill = await this.skillsService.remove(id);
    await this.auditService.record({
      action: 'delete',
      entity: 'Skill',
      entityId: id,
      summary: `Deleted skill "${skill.name}"`,
      actor: user.email,
    });
    return { success: true };
  }
}
