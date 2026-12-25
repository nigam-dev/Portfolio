import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/strategies/jwt.strategy.js';
import { AuditService } from '../audit/audit.service.js';
import { EducationService } from './education.service.js';
import { CreateEducationDto, UpdateEducationDto } from './dto/education.dto.js';

@Controller('education')
export class EducationController {
  constructor(
    private readonly educationService: EducationService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  findAll() {
    return this.educationService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateEducationDto, @CurrentUser() user: JwtPayload) {
    const entry = await this.educationService.create(dto);
    await this.auditService.record({
      action: 'create',
      entity: 'Education',
      entityId: entry._id.toString(),
      summary: `Added education "${entry.institution}"`,
      actor: user.email,
    });
    return entry;
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateEducationDto, @CurrentUser() user: JwtPayload) {
    const entry = await this.educationService.update(id, dto);
    await this.auditService.record({
      action: 'update',
      entity: 'Education',
      entityId: id,
      summary: `Updated education "${entry.institution}"`,
      actor: user.email,
    });
    return entry;
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    const entry = await this.educationService.remove(id);
    await this.auditService.record({
      action: 'delete',
      entity: 'Education',
      entityId: id,
      summary: `Deleted education "${entry.institution}"`,
      actor: user.email,
    });
    return { success: true };
  }
}
